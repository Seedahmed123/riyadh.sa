export interface User {
  uid: string;
  name: string;
  mail: string;
  full_name?: string;
  field_image?: string;
  csrf_token?: string;
  logout_token?: string;
  roles?: string[];
}
