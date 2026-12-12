"use client";
import React, { useState } from "react";
import "../globals.css";
import Menu from "@/components/Menu/Menu";
import Create from "@/components/New/Create";
import Header from "@/components/Menu/Header";
import Tabs from "@/components/Layout/Tabs";
import Splash from "@/components/Layout/Splash";
import { useUser } from "@/context/AuthContext";
import { useToken } from "@/hooks/useAuth";
import { usePathname } from "next/navigation";
import { isTab } from "@/constants/tabs";
import { defaultUser } from "@/interfaces/User";
import { subscribeToAlerts } from "@/hooks/useSupabaseEvents";
import { subscribeToMessages } from "@/hooks/useParty";

export default function MainLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { loading } = useToken();
  const { user } = useUser();
  const pathname = usePathname();
  const [loader, setLoader] = useState(true);
  const [creating, setCreating] = useState(false);

  subscribeToAlerts(user.id);
  subscribeToMessages();

  return loader ? (
    <Splash done={!loading} onExit={() => setLoader(false)} />
  ) : (
    <>
      <main className="flex flex-col justify-start items-center relative">
        <Header />
        <Tabs />
        {!isTab(pathname) && children}
        <Menu setCreating={setCreating} />
      </main>

      {user.id !== defaultUser.id && (
        <Create open={creating} setOpen={setCreating} />
      )}
    </>
  );
}
