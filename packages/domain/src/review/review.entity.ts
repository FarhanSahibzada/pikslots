import { err, ok } from '../shared';
import type { Result, ValidationError } from '../shared';
import type { UserRole } from '../user/types';

// ── Types ─────────────────────────────────────────────────────────────────────

/**
 * - `pending`: waiting for the business to publish it (auto-publish is off)
 * - `published`: shown on the public booking page
 * - `hidden`: kept, but not shown anywhere public
 */
export type ReviewStatus = 'pending' | 'published' | 'hidden';

export const REVIEW_STATUSES: readonly ReviewStatus[] = ['pending', 'published', 'hidden'];

export const REVIEW_LIMITS = {
  minRating: 1,
  maxRating: 5,
  commentMaxLength: 2000,
  replyMaxLength: 1000,
} as const;

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ReviewProps {
  readonly id: string;
  readonly businessId: string;
  readonly bookingId: string; // one review per booking
  readonly customerId: string;

  // copied from the booking and customer when the review is written, so the
  // review reads the same after the booking or customer changes
  readonly customerName: string;
  readonly serviceTitle: string;
  readonly bookingStartTime: string; // ISO 8601 UTC

  readonly rating: number; // whole number, 1–5
  readonly comment: string; // may be empty
  readonly status: ReviewStatus;
  readonly publishedAt: Date | null; // when it was last published

  readonly reply: string | null; // the business's public answer
  readonly repliedAt: Date | null;
  readonly repliedBy: string | null; // user id

  // audit — createdBy is the customer id
  readonly createdAt: Date;
  readonly createdBy: string;
  readonly updatedAt: Date;
  readonly updatedBy: string;
  readonly deletedAt: Date | null;
  readonly deletedBy: string | null;
  readonly isDeleted: boolean;
}

// ── Create input ──────────────────────────────────────────────────────────────

export interface CreateReviewInput {
  id: string;
  businessId: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  serviceTitle: string;
  bookingStartTime: string;
  rating: number;
  comment: string;
  /** The business's auto-publish setting when the review is written. */
  autoPublish: boolean;
}

const invalid = (message: string): ValidationError => ({
  kind: 'validation',
  message,
  timestamp: new Date(),
});

// ── Entity ────────────────────────────────────────────────────────────────────

export class Review {
  private readonly props: ReviewProps;

  private constructor(props: ReviewProps) {
    this.props = props;
  }

  /**
   * A new review from a customer. It is published straight away when the
   * business auto-publishes reviews, and waits as `pending` otherwise.
   */
  static create(input: CreateReviewInput): Result<Review, ValidationError> {
    const ratingError = Review.validateRating(input.rating);
    if (ratingError) return err(ratingError);

    const comment = input.comment.trim();
    if (comment.length > REVIEW_LIMITS.commentMaxLength)
      return err(
        invalid(`A review can be at most ${REVIEW_LIMITS.commentMaxLength} characters`),
      );

    const now = new Date();
    return ok(
      new Review({
        id: input.id,
        businessId: input.businessId,
        bookingId: input.bookingId,
        customerId: input.customerId,
        customerName: input.customerName.trim(),
        serviceTitle: input.serviceTitle,
        bookingStartTime: input.bookingStartTime,
        rating: input.rating,
        comment,
        status: input.autoPublish ? 'published' : 'pending',
        publishedAt: input.autoPublish ? now : null,
        reply: null,
        repliedAt: null,
        repliedBy: null,
        createdAt: now,
        createdBy: input.customerId,
        updatedAt: now,
        updatedBy: input.customerId,
        deletedAt: null,
        deletedBy: null,
        isDeleted: false,
      }),
    );
  }

  /**
   * Reconstitutes a Review from already-validated data (e.g. a database row).
   * Never call with raw untrusted input.
   */
  static reconstitute(props: ReviewProps): Review {
    return new Review(props);
  }

  private static validateRating(rating: number): ValidationError | null {
    if (
      !Number.isInteger(rating) ||
      rating < REVIEW_LIMITS.minRating ||
      rating > REVIEW_LIMITS.maxRating
    )
      return invalid(
        `Rating must be a whole number from ${REVIEW_LIMITS.minRating} to ${REVIEW_LIMITS.maxRating}`,
      );
    return null;
  }

  // ── Business rules ──────────────────────────────────────────────────────────

  /**
   * Who may publish, hide or reply to a business's reviews: the Platform Owner
   * for any business, Business Owners and Admins only for their own.
   */
  static canManage(callerRole: UserRole, isPartOfSameBusiness: boolean): boolean {
    if (callerRole === 'Platform Owner') return true;
    return (callerRole === 'Business Owner' || callerRole === 'Admin') && isPartOfSameBusiness;
  }

  /**
   * The name shown on the public booking page: first name and last initial,
   * e.g. "Amina K.", so a customer's full name is never public.
   */
  static publicName(fullName: string): string {
    const [first = '', ...rest] = fullName.trim().split(/\s+/).filter(Boolean);
    const lastInitial = rest.at(-1)?.charAt(0).toUpperCase();
    return lastInitial ? `${first} ${lastInitial}.` : first;
  }

  get isPublished(): boolean {
    return this.props.status === 'published';
  }

  // ── Mutation methods ────────────────────────────────────────────────────────

  publish(updatedBy: string): Review {
    if (this.props.status === 'published') return this;
    const now = new Date();
    return new Review({
      ...this.props,
      status: 'published',
      publishedAt: now,
      updatedAt: now,
      updatedBy,
    });
  }

  hide(updatedBy: string): Review {
    if (this.props.status === 'hidden') return this;
    return new Review({
      ...this.props,
      status: 'hidden',
      updatedAt: new Date(),
      updatedBy,
    });
  }

  /** Sets the business's reply. An empty reply removes it. */
  reply(text: string, repliedBy: string): Result<Review, ValidationError> {
    const reply = text.trim();
    if (reply === '') return ok(this.removeReply(repliedBy));
    if (reply.length > REVIEW_LIMITS.replyMaxLength)
      return err(invalid(`A reply can be at most ${REVIEW_LIMITS.replyMaxLength} characters`));

    const now = new Date();
    return ok(
      new Review({
        ...this.props,
        reply,
        repliedAt: now,
        repliedBy,
        updatedAt: now,
        updatedBy: repliedBy,
      }),
    );
  }

  removeReply(updatedBy: string): Review {
    if (this.props.reply === null) return this;
    return new Review({
      ...this.props,
      reply: null,
      repliedAt: null,
      repliedBy: null,
      updatedAt: new Date(),
      updatedBy,
    });
  }

  // ── Identity ────────────────────────────────────────────────────────────────

  get id(): string {
    return this.props.id;
  }

  equals(other: Review): boolean {
    return this.props.id === other.props.id;
  }

  // ── Snapshot ──────────────────────────────────────────────────────────────

  toProps(): ReviewProps {
    return this.props;
  }

  // ── Core fields ─────────────────────────────────────────────────────────────

  get businessId(): string {
    return this.props.businessId;
  }
  get bookingId(): string {
    return this.props.bookingId;
  }
  get customerId(): string {
    return this.props.customerId;
  }
  get customerName(): string {
    return this.props.customerName;
  }
  get serviceTitle(): string {
    return this.props.serviceTitle;
  }
  get bookingStartTime(): string {
    return this.props.bookingStartTime;
  }
  get rating(): number {
    return this.props.rating;
  }
  get comment(): string {
    return this.props.comment;
  }
  get status(): ReviewStatus {
    return this.props.status;
  }
  get publishedAt(): Date | null {
    return this.props.publishedAt;
  }
  get replyText(): string | null {
    return this.props.reply;
  }
  get repliedAt(): Date | null {
    return this.props.repliedAt;
  }
  get repliedBy(): string | null {
    return this.props.repliedBy;
  }

  // ── Audit fields ─────────────────────────────────────────────────────────────

  get createdAt(): Date {
    return this.props.createdAt;
  }
  get createdBy(): string {
    return this.props.createdBy;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
  get updatedBy(): string {
    return this.props.updatedBy;
  }
  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }
  get deletedBy(): string | null {
    return this.props.deletedBy;
  }
  get isDeleted(): boolean {
    return this.props.isDeleted;
  }
}
