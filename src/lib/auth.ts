import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { phoneNumber } from "better-auth/plugins";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  baseURL: process.env.BETTER_AUTH_BASE_URL,
  plugins: [
    phoneNumber({
      sendOTP: ({ phoneNumber, code }: { phoneNumber: string, code: string }) => {
        console.log(`[DEV] OTP for ${phoneNumber}: ${code}`);
      },
      signUpOnVerification: {
          getTempEmail: (phoneNumber) => {
              return `${phoneNumber}@my-site.com`
          },
          //optionally, you can also pass `getTempName` function to generate a temporary name for the user
          getTempName: (phoneNumber) => {
              return phoneNumber //by default, it will use the phone number as the name
          }
      }
    }),
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "USER",
      },
    },
  },
});
