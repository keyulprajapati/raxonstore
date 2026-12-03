import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminRoutes } from '@/lib/routes';
import type { SettingsSectionKey, SiteSettingsFormValues } from '../types';

export function useSiteSettingsForm(initialValues: SiteSettingsFormValues) {
    const [activeTab, setActiveTab] = useState<SettingsSectionKey>('header');
    const form = useForm<SiteSettingsFormValues>(initialValues);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.put(adminRoutes.settings(), {
            preserveScroll: true,
            onError: (errors) => toast.error(Object.values(errors)[0] || 'Failed to save settings'),
        });
    };

    return {
        activeTab,
        setActiveTab,
        form,
        submit,
    };
}
