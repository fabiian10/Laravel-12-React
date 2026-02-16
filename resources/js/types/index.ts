export type * from './auth';
export type * from './navigation';
export type * from './ui';

import type { Auth } from './auth';

export type SharedData = {
    name: string;
    auth: Auth;
    flash: {
        success: string | null;
        error: string | null;
    };
    sidebarOpen: boolean;
    [key: string]: unknown;
};

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = T & {
    auth: Auth;
    flash: {
        success: string | null;
        error: string | null;
    };
};
