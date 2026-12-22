/**
 * FLAYRA IDENTITY DOMAIN AGGREGATE ROOT
 * Entity: UserIdentity
 */

export type UserRole = 
  | 'VERIFIED_STUDENT'
  | 'VERIFIED_ALUMNI'
  | 'CREATOR'
  | 'CAMPUS_AMBASSADOR'
  | 'COMMUNITY_ADMIN'
  | 'CLUB_LEADER'
  | 'MODERATOR'
  | 'PARTNER'
  | 'UNIVERSITY_ADMIN'
  | 'SUPER_ADMIN'
  | 'SYSTEM';

export type AccountStatus = 'PENDING_OTP' | 'ACTIVE' | 'SUSPENDED' | 'BANNED';
export type VerificationLevel = 'UNVERIFIED' | 'EMAIL_VERIFIED' | 'DOCUMENT_VERIFIED';

export interface UserIdentityProps {
  id: string;
  fid: string;
  eduEmail: string;
  role: UserRole;
  verificationLevel: VerificationLevel;
  trustScore: number;
  riskScore: number;
  accountStatus: AccountStatus;
  createdAt: Date;
}

export class UserIdentity {
  private constructor(private readonly props: UserIdentityProps) {}

  public static create(props: UserIdentityProps): UserIdentity {
    if (!props.eduEmail.includes('@')) {
      throw new Error('FLY_AUTH_002: Invalid email address payload');
    }
    return new UserIdentity(props);
  }

  public get id(): string { return this.props.id; }
  public get fid(): string { return this.props.fid; }
  public get eduEmail(): string { return this.props.eduEmail; }
  public get role(): UserRole { return this.props.role; }
  public get verificationLevel(): VerificationLevel { return this.props.verificationLevel; }
  public get trustScore(): number { return this.props.trustScore; }
  public get riskScore(): number { return this.props.riskScore; }
  public get accountStatus(): AccountStatus { return this.props.accountStatus; }

  public isFlaggedHighRisk(): boolean {
    return this.props.riskScore > 70;
  }
}
