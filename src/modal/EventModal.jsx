import React from "react";
import Modal, { useModal } from "@clayui/modal";
import Button from "@clayui/button";

export default function EventModal({ open, event, onClose }) {
  const { observer, onOpenChange } = useModal({ onClose });

  if (!open || !event) return null;

  const handleClose = () => onOpenChange(false);

  return (
    <Modal observer={observer} size="lg" status="info">
      <Modal.Header>{event.title ?? "Événement"}</Modal.Header>

      <Modal.Body>
        {event.url ? (
          <iframe
            title="Détail"
            src={event.url}
            style={{ width: "100%", height: "30vh", border: 0 }}
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          />
        ) : (
          <p>No URL provided for this event.</p>
        )}
      </Modal.Body>

      <Modal.Footer
        last={
          <Button.Group spaced>
            <Button onClick={handleClose}>Close</Button>
          </Button.Group>
        }
      />
    </Modal>
  );
}