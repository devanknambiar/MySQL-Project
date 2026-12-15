import Modal from './Modal.jsx';

export default function ConfirmDialog({ title = 'Delete record?', message, onCancel, onConfirm, busy = false }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="confirm-copy">{message}</p>
      <div className="form-actions"><button className="button button-secondary" onClick={onCancel} disabled={busy}>Cancel</button><button className="button button-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Deleting…' : 'Delete'}</button></div>
    </Modal>
  );
}
