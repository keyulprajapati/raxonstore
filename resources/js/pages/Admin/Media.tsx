import { MediaLibraryWorkspace, type MediaRow } from '@/features/media';
import { AdminLayout } from '@/layouts/AdminLayout';

export default function Media({ assets }: { assets: MediaRow[] }) {
    return (
        <AdminLayout title="Local Media Storage">
            <div className="space-y-4">
                <MediaLibraryWorkspace assets={assets} />
            </div>
        </AdminLayout>
    );
}
