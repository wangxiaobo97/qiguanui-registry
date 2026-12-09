export type AuthMode = "password" | "sms" | "sso";

export type AuthBrand = {
  mark?: string;
  name: string;
  sub?: string;
  badge?: string;
  href?: string;
};

export type AuthHighlight = {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "lime" | "accent";
};

export type AuthTrustItem = {
  icon: string;
  label: string;
};

export type AuthProvider = {
  id: string;
  label: string;
  icon?: string;
};

export type AuthSubmitPayload = {
  mode: AuthMode;
  account?: string;
  password?: string;
  remember?: boolean;
  phone?: string;
  otp?: string;
  tenant?: string;
};
