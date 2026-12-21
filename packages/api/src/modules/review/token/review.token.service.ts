import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { err, ok } from '@pikslots/domain';
import type { Result, ReviewLinkInvalidError } from '@pikslots/domain';
import { REVIEW_LINK_EXPIRED_MESSAGE } from '@pikslots/shared';
import * as jwt from 'jsonwebtoken';
import type { Env } from 'src/shared/config/env';

/** How long a review link works. */
export const REVIEW_LINK_LIFETIME = '30d';

/** A `purpose` the login and invite tokens never carry, so neither is accepted here. */
const REVIEW_PURPOSE = 'review';

export interface ReviewTokenPayload {
  bookingId: string;
  businessId: string;
}

interface SignedReviewToken extends ReviewTokenPayload {
  purpose: typeof REVIEW_PURPOSE;
}

const linkInvalid = (
  reason: ReviewLinkInvalidError['reason'],
): ReviewLinkInvalidError => ({
  kind: 'review_link_invalid',
  reason,
  message:
    reason === 'expired'
      ? REVIEW_LINK_EXPIRED_MESSAGE
      : 'This review link is not valid',
  timestamp: new Date(),
});

/**
 * Signs and checks the link in a review request email. Customers have no
 * account, so the link is what proves which booking they're reviewing.
 * Nothing is stored: reusing a link is stopped by the one-review-per-booking
 * rule, not by the token.
 */
@Injectable()
export class ReviewTokenService {
  constructor(private readonly configService: ConfigService<Env, true>) {}

  private get secret(): string {
    return this.configService.getOrThrow('REVIEW_TOKEN_SECRET', {
      infer: true,
    });
  }

  sign(payload: ReviewTokenPayload): string {
    const claims: SignedReviewToken = {
      bookingId: payload.bookingId,
      businessId: payload.businessId,
      purpose: REVIEW_PURPOSE,
    };
    return jwt.sign(claims, this.secret, {
      expiresIn: REVIEW_LINK_LIFETIME,
      algorithm: 'HS256',
    });
  }

  verify(token: string): Result<ReviewTokenPayload, ReviewLinkInvalidError> {
    let decoded: string | jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, this.secret, { algorithms: ['HS256'] });
    } catch (error) {
      return err(
        linkInvalid(
          error instanceof jwt.TokenExpiredError ? 'expired' : 'invalid',
        ),
      );
    }

    if (
      typeof decoded !== 'object' ||
      decoded.purpose !== REVIEW_PURPOSE ||
      typeof decoded.bookingId !== 'string' ||
      typeof decoded.businessId !== 'string'
    )
      return err(linkInvalid('invalid'));

    return ok({
      bookingId: decoded.bookingId,
      businessId: decoded.businessId,
    });
  }
}

export const REVIEW_LINK_INVALID = linkInvalid;
