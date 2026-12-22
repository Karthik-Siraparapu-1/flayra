/**
 * FLAYRA SPRINT 1 — USER PROFILE DOMAIN MODEL
 */

export interface StudentProfileProps {
  id: string;
  userId: string;
  fid: string;
  universityId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  major: string;
  graduationYear: number;
}

export class StudentProfile {
  constructor(private readonly props: StudentProfileProps) {}

  public get fid(): string { return this.props.fid; }
  public get displayName(): string { return this.props.displayName; }
  public get major(): string { return this.props.major; }
  public get graduationYear(): number { return this.props.graduationYear; }

  public toJSON() {
    return {
      fid: this.props.fid,
      displayName: this.props.displayName,
      avatarUrl: this.props.avatarUrl || null,
      bio: this.props.bio || null,
      major: this.props.major,
      graduationYear: this.props.graduationYear,
    };
  }
}
