"use client";

import { useState, type ReactNode } from "react";
import { TabBar } from "./tab-bar";
import { ToastProvider } from "./toast";
import { InstallPrompt } from "./install-prompt";
import { OfflineSync } from "./offline-sync";
import { Sheet } from "./sheet";
import { HallsProvider } from "@/lib/halls-context";
import { AddCustomerSheet } from "@/app/(app)/people/add-customer-sheet";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [addSheetOpen, setAddSheetOpen] = useState(false);

  return (
    <HallsProvider>
      <main className="pb-24">{children}</main>
      <TabBar onAdd={() => setAddSheetOpen(true)} />
      <ToastProvider />
      <InstallPrompt />
      <OfflineSync />

      {/* Global "+" button → Add customer + order sheet */}
      <Sheet
        open={addSheetOpen}
        onClose={() => setAddSheetOpen(false)}
        title="New customer"
      >
        <AddCustomerSheet
          initial={null}
          existingCustomers={[]}
          onCancel={() => setAddSheetOpen(false)}
          onSaved={() => {
            setAddSheetOpen(false);
            window.location.reload();
          }}
        />
      </Sheet>
    </HallsProvider>
  );
}
