export interface SignInParams {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignUpParams {
  email: string;
  name: string;
  password: string;
  rememberMe?: boolean;
}
