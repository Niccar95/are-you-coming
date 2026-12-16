import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  Ticket,
  LayoutDashboard,
  LogOut,
  ClipboardList,
} from "lucide-react";

import { auth, signOut } from "@/auth";
import MobileMenu from "./MobileMenu";

const Navbar = async () => {
  const session = await auth();

  if (!session) return null;

  return (
    <>
      {/* Mobile: top bar */}
      <nav className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-zinc-200 flex items-center justify-between px-4 z-50">
        <div className="flex items-center gap-4">
          <MobileMenu
            name={session?.user?.name || ""}
            signOutAction={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          />

          <Link href="/dashboard">
            <Image
              src="/are-you-coming-logo-light-q.svg"
              alt="Are You Coming?"
              width={82}
              height={30}
            />
          </Link>
        </div>
      </nav>

      {/* Desktop: left sidebar */}
      <nav className="hidden md:flex fixed top-0 left-0 h-screen w-56 bg-white border-r border-zinc-200 flex-col justify-between p-4 z-50">
        <section className="flex flex-col gap-2">
          <Link
            href="/dashboard"
            className="pb-4 mb-2 border-b border-zinc-200 block"
          >
            <Image
              src="/are-you-coming-logo-light-q.svg"
              alt="Are You Coming?"
              width={130}
              height={47}
            />
          </Link>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-zinc-200 shrink-0" />
            <p className="text-xs text-zinc-500 truncate">
              {session?.user?.name}
            </p>
          </div>
          <ul className="flex flex-col gap-2 list-none">
            <li>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-violet-600 hover:bg-violet-50 px-3 py-2 rounded-md transition-colors"
              >
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/events"
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-violet-600 hover:bg-violet-50 px-3 py-2 rounded-md transition-colors"
              >
                <Ticket size={16} />
                Manage Events
              </Link>
            </li>
            <li>
              <Link
                href="/calendar"
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-violet-600 hover:bg-violet-50 px-3 py-2 rounded-md transition-colors"
              >
                <CalendarDays size={16} />
                Calendar
              </Link>
            </li>
            <li>
              <Link
                href="/inventories"
                className="flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-violet-600 hover:bg-violet-50 px-3 py-2 rounded-md transition-colors"
              >
                <ClipboardList size={16} /> Manage Inventories
              </Link>
            </li>
          </ul>
        </section>
        <section className="flex flex-col gap-2 border-t border-zinc-200 pt-4">
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button type="submit" className="btn-danger w-full">
              <LogOut size={14} />
              Sign out
            </button>
          </form>
        </section>
      </nav>
    </>
  );
};

export default Navbar;
