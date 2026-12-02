import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LangService } from '../services/lang.service';

export const authGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isAuthenticated()) return true;
  const lang = inject(LangService).lang();
  return router.createUrlTree(['/', lang, 'login']);
};
