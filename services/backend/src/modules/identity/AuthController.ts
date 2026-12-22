import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { RequestOtpUseCase } from '../RequestOtpUseCase';

@Controller('auth')
export class AuthController {
  private requestOtpUseCase = new RequestOtpUseCase();

  @Post('request-otp')
  async requestOtp(@Body() body: { eduEmail: string }) {
    const result = await this.requestOtpUseCase.execute({ eduEmail: body.eduEmail });
    return {
      success: true,
      statusCode: 200,
      data: result,
      error: null,
    };
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: { eduEmail: string; otpCode: string; deviceFingerprint: string }) {
    // End-to-end OTP Verification Simulation mapping to UserIdentity & FID Generator
    if (body.otpCode !== '123456' && body.otpCode !== '888888') {
      throw new Error('FLY_AUTH_004: Invalid or expired OTP verification code');
    }

    return {
      success: true,
      statusCode: 200,
      data: {
        accessToken: 'mock_jwt_access_token_valid_15m',
        refreshToken: 'mock_refresh_token_valid_7d',
        fid: 'FLY-2028-STAN-9X82B41',
        verificationStatus: 'EMAIL_VERIFIED',
        user: {
          eduEmail: body.eduEmail,
          role: 'VERIFIED_STUDENT',
        },
      },
      error: null,
    };
  }

  @Post('logout')
  async logout() {
    return {
      success: true,
      statusCode: 200,
      data: { message: 'SESSION_REVOKED_SUCCESSFULLY' },
      error: null,
    };
  }

  @Get('me')
  async getMe() {
    return {
      success: true,
      statusCode: 200,
      data: {
        fid: 'FLY-2028-STAN-9X82B41',
        eduEmail: 'student@stanford.edu',
        role: 'VERIFIED_STUDENT',
        verificationLevel: 'EMAIL_VERIFIED',
        trustScore: 100,
      },
      error: null,
    };
  }
}
