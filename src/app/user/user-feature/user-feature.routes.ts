import { Routes } from '@angular/router';
import { AuthGuard } from '../../guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', 
    loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) 
  },
    
  { path: 'all-books', 
    loadComponent: () => import('./all-books/all-books.component').then(m => m.AllBooksComponent) 
  },

  {
    path: 'sell-here',
    canActivate: [AuthGuard],
    loadChildren: () => import('./sell-here/sell-here.routes').then(m => m.SELL_HERE_ROUTES)
  },

  {
    path: 'book/:id',
    loadComponent: () => import('./book-details/book-details.component').then(m => m.BookDetailsComponent)
  },
  
  {
    path: 'messaging',
    canActivate: [AuthGuard],
    loadChildren: () => import('./messaging/messaging.route').then(m => m.messagingRoutes)
  },
   {
    path: 'user-profile',
    canActivate: [AuthGuard],
    loadComponent: () => import('./user-profile/user-profile.component').then(m => m.UserProfileComponent)
  },
  {
    path: 'user-setting',
    canActivate: [AuthGuard],
    loadComponent: () => import('./user-setting/user-setting.component').then(m => m.UserSettingComponent)
  }
];