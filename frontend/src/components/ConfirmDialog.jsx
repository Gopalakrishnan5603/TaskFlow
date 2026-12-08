import Modal from './Modal';
import btn from '../styles/buttons.module.css';
import styles from './ConfirmDialog.module.css';

export default function ConfirmDialog({
    title = 'Are you sure?',
    message,
    confirmLabel = 'Yes',
    cancelLabel = 'No',
    onConfirm,
    onCancel,
    busy = false,
    danger = false,
}) {
    return (
        <Modal
            title={title}
            size="sm"
            onClose={onCancel}
            footer={
                <>
                    <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={onCancel} disabled={busy}>
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={`${btn.btn} ${danger ? btn.danger : btn.primary}`}
                        onClick={onConfirm}
                        disabled={busy}
                    >
                        {busy ? 'Please wait…' : confirmLabel}
                    </button>
                </>
            }
        >
            <p className={styles.message}>{message}</p>
        </Modal>
    );
}
