/**
 * The people who build Pikslots, shown on /contributors/.
 *
 * To add someone, append an entry. `githubId` is the numeric account id, used for the avatar:
 *   gh api users/<login> --jq .id
 * The list below matches the repository's commit history. Keep the founder first; everyone else
 * is listed in order of contribution.
 */
export interface Contributor {
  name: string;
  /** GitHub username. */
  github: string;
  githubId: number;
  /** Shown as a badge. Leave out for regular contributors. */
  role?: string;
  /** One line about what they do on the project. Optional. */
  note?: string;
}

export const founder: Contributor = {
  name: 'Afaq Javed',
  github: 'AfaqJaved',
  githubId: 68289832,
};

export const contributors: Contributor[] = [
  { name: 'Farhan Sahibzada', github: 'FarhanSahibzada', githubId: 154471620 },
  { name: 'Amir Ali', github: 'amirali729', githubId: 217953960 },
  { name: 'Nabin Kandel', github: 'nabinkdl', githubId: 105159506 },
  { name: 'Ammaar Ali', github: 'ammaar-ali', githubId: 211864032 },
];

export const githubUrl = (person: Contributor) => `https://github.com/${person.github}`;

/** Avatar from GitHub. Downloaded and optimized at build time, never requested by visitors. */
export const avatarUrl = (person: Contributor) =>
  `https://avatars.githubusercontent.com/u/${person.githubId}?v=4&s=400`;
