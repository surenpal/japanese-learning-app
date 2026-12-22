import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    id: string;
    passwordVersion?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    passwordVersion?: number;
  }
}
