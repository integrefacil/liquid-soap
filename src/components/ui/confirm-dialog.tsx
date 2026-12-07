import { Dialog, Heading, Modal } from "react-aria-components";
import { Button } from "./button";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  destructive?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancelar",
  onConfirm,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={open}
      onOpenChange={onOpenChange}
      isDismissable
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-[2px]"
    >
      <Dialog className="w-full max-w-md rounded-xl border bg-card p-6 text-card-foreground shadow-lg outline-none">
        {({ close }) => (
          <div className="grid gap-2">
            <Heading slot="title" className="text-lg font-semibold tracking-tight">
              {title}
            </Heading>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Button variant="outline" onPress={close}>
                {cancelLabel}
              </Button>
              <Button
                variant={destructive ? "destructive" : "default"}
                onPress={() => {
                  onConfirm();
                  close();
                }}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </Modal>
  );
}
