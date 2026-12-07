"use client";
import React from "react";
import store from "@/store/store";
import { AppProgressProvider } from "@bprogress/next";
import { Toaster } from "sonner";
import { Provider } from "react-redux";
import { UserProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeProvider";
import { PushProvider } from "@/context/PushContext";
import { InstallProvider } from "@/context/InstallContext";
import { SocketProvider } from "@/context/SocketContext";
import { ValorantProvider } from "@/context/ValorantContext";
import { CookiesProvider } from "react-cookie";
import { ScrollRestoration } from "@/context/ScrollRestoration";
import { AuthReminderProvider } from "@/context/AuthReminderProvider";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { ValorantAssets } from "@/interfaces/Valorant";

interface Props {
  assets: ValorantAssets;
  children: React.ReactNode;
}

export default function Providers({ assets, children }: Props) {
  return (
    <ThemeProvider>
      <UserProvider>
        <CookiesProvider>
          <Provider store={store}>
            <SocketProvider>
              <ScrollRestoration />
              <ValorantProvider assets={assets}>
                <AuthReminderProvider>
                  <AppProgressProvider
                    height="4px"
                    options={{ showSpinner: false }}
                    shallowRouting
                    color="var(--placeholder)"
                  >
                    <InstallProvider>
                      <PushProvider>
                        <TooltipProvider>{children}</TooltipProvider>
                      </PushProvider>
                    </InstallProvider>
                  </AppProgressProvider>
                </AuthReminderProvider>
              </ValorantProvider>
              <Toaster richColors position="top-center" />
            </SocketProvider>
          </Provider>
        </CookiesProvider>
      </UserProvider>
    </ThemeProvider>
  );
}
