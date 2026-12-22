import { UserIdentity } from './UserIdentity';

export interface RequestOtpInput {
  eduEmail: string;
}

export interface RequestOtpOutput {
  success: boolean;
  message: string;
  expiresInSeconds: number;
}

export class RequestOtpUseCase {
  public async execute(input: RequestOtpInput): Promise<RequestOtpOutput> {
    const emailLower = input.eduEmail.toLowerCase().trim();
    
    // Invariant validation
    if (!emailLower.endsWith('.edu') && !emailLower.endsWith('.ac.uk')) {
      throw new Error('FLY_VERIFY_102: Must register using an accredited university email address.');
    }

    // In a real execution environment, this calls MailerService & Redis Session Store
    return {
      success: true,
      message: 'OTP_SENT_TO_ACADEMIC_MAIL',
      expiresInSeconds: 600,
    };
  }
}
