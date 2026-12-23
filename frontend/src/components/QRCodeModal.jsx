import Modal from './Modal';
import QRCodeCard from './QRCodeCard';

export default function QRCodeModal({ isOpen, onClose, title, subtitle, qrProps }) {
  if (!qrProps) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} subtitle={subtitle} size="md">
      <QRCodeCard {...qrProps} size={184} />
    </Modal>
  );
}
