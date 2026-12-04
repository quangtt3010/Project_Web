export interface CurrentUser {
  id: string;
  name: string;
}

export function useCurrentUser(): CurrentUser {
  return { id: '665f1c2a9b1e8a0012345678', name: 'Hoàng Hữu Hải Đăng' };
}