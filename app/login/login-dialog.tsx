"use client";

import { useLayoutEffect, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Fenêtre modale qu'on ne peut pas fermer : la connexion est obligatoire.
 * `open` est contrôlé sans onOpenChange, donc Échap et le clic à l'extérieur
 * n'ont aucun effet.
 */
export function LoginDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  // Next.js garde la page masquée dans le DOM après la navigation : sans cette
  // fermeture, la modale (rendue dans <body>) bloquerait la page d'accueil.
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- rouvre au retour sur la page
    setOpen(true);
    return () => setOpen(false);
  }, []);

  return (
    <Dialog open={open}>
      <DialogContent lang="fr" showCloseButton={false} className="gap-6 p-6">
        <DialogHeader>
          <DialogTitle className="text-xl">Connexion</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
