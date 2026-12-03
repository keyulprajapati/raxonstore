import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { AdminProductRow } from '../types';

interface ProductDeleteDialogProps {
    target: AdminProductRow | null;
    submitting: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

export function ProductDeleteDialog({ target, submitting, onClose, onConfirm }: ProductDeleteDialogProps) {
    return (
        <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Product</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to permanently delete <span className="font-medium text-foreground">{target?.name}</span>? This also removes
                        its click history and removes it from <code>/sitemap.xml</code>.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="outline" size="sm" onClick={onClose} className="h-8">
                        Cancel
                    </Button>
                    <Button type="button" variant="destructive" size="sm" disabled={submitting} onClick={onConfirm} className="h-8">
                        {submitting ? 'Deleting...' : 'Delete Product'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
