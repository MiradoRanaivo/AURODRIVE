import { computed, inject } from '@angular/core';
import { AuthService } from '../../core/auth';
import { Store } from '../../core/store';
import { fmtAr } from '../../core/utils';

export abstract class Base {
  store = inject(Store); auth = inject(AuthService); fmt = fmtAr;
  mine = computed(() => this.store.rentals().filter(r => r.userId === this.auth.user()?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}
