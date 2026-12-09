import React from "react";
import Link from "next/link";
import { ShieldCheck, Sprout, TrendingUp, Users, ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const PHOTO_CREDITS = [
  {
    subject: "Indian Vegetable Market (Hero)",
    author: "Vyacheslav Argenberg",
    licence: "CC BY 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Vegetable_market,_Havelock_Island,_Andamans.jpg",
  },
  {
    subject: "Red Onions & Market Stall",
    author: "Johnnybam",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Fresh_okra,_red_onions,_garlic,_ginger,_and_peppers_at_a_market_stall.jpg",
  },
  {
    subject: "Tomatoes in Woven Baskets",
    author: "Johnnybam",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Fresh_red_tomatoes_and_onions_in_woven_baskets_at_a_Eke_AWKA_Anambra_state_nigerian_market.jpg",
  },
  {
    subject: "Bulk Potatoes Harvest",
    author: "USDAgov",
    licence: "Public Domain",
    url: "https://commons.wikimedia.org/wiki/File:Bulk_red_onions_and_potatoes_ready_for_delivery_or_for_volunteer_teams_to_repackage_as_needed_at_City_Harvest%E2%80%99s_food_rescue_facility_in_Long_Island_City,_N_Y_(20150916-OSEC-LSC-0017).jpg",
  },
  {
    subject: "Fresh Bananas Bunch",
    author: "NiferO",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:A_bunch_of_ripe_banana.jpg",
  },
  {
    subject: "Wheat Harvest Field",
    author: "U.S. Department of Agriculture",
    licence: "Public Domain",
    url: "https://commons.wikimedia.org/wiki/File:Wheat_harvest_on_field.jpg",
  },
  {
    subject: "Split Red Lentils (Pulses)",
    author: "Eliska Jindriskova",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Su%C5%A1en%C3%A1_p%C5%AFlen%C3%A1_%C4%8Derven%C3%A1_%C4%8Do%C4%8Dka.jpg",
  },
  {
    subject: "Turmeric Root & Powder",
    author: "formulatehealth",
    licence: "CC BY 2.0",
    url: "https://commons.wikimedia.org/wiki/File:Turmeric_Root_and_Turmeric_Powder.jpg",
  },
  {
    subject: "Mature Cotton Boll (Raichur, Karnataka)",
    author: "Nanditha Gogate, WELL Labs",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:Mature_cotton_boll_in_Raichur,_Karnataka.jpg",
  },
  {
    subject: "Soybean Seeds",
    author: "Jozef020",
    licence: "CC BY-SA 4.0",
    url: "https://commons.wikimedia.org/wiki/File:SOYBEAN_04.jpg",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#1C241E]">
      <SiteHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <section className="space-y-4">
          <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#14452F] leading-tight">
            Built to Help Farmers Keep More of What They Grow
          </h1>
          <p className="text-base sm:text-lg text-[#4A564D] leading-relaxed max-w-3xl">
            KisanMarket AI combines verified regional APMC mandi benchmarks, transparent net-realization calculations, direct farm-lot listings, and a practical multilingual assistant so growers never have to sell blind.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Mandi Transparency",
              body: "Modal prices, distance estimates, and handling math are presented side-by-side so farmers compare real net payout rather than gross rates alone.",
              icon: TrendingUp,
            },
            {
              title: "Privacy-First Trade",
              body: "Farmers publish crop quantities and district locations publicly while private phone numbers and emails stay protected behind authenticated accounts.",
              icon: ShieldCheck,
            },
            {
              title: "FPO & Direct Buyers",
              body: "Supports both individual growers and Farmer Producer Organizations seeking bulk procurement tenders.",
              icon: Users,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white border border-[#DFD9C8] rounded-2xl p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#14452F] text-[#FACC15] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="font-heading font-bold text-lg text-[#1C241E]">{item.title}</h2>
                <p className="text-sm text-[#4A564D] leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </section>

        <section className="bg-[#14452F] text-white rounded-3xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-extrabold">Explore Live Produce Lots</h2>
            <p className="text-sm text-[#CDE0D2]">
              Filter crops across districts, compare rates, or ask our AI assistant before dispatching.
            </p>
          </div>
          <Link
            href="/marketplace"
            className="km-btn-press inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#EAB308] text-[#1C241E] font-bold text-sm shrink-0"
          >
            <Sprout className="w-4 h-4" />
            <span>Open Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* Wikimedia Commons Photo Attributions */}
        <section id="photo-credits" className="bg-white border border-[#DFD9C8] rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg text-[#14452F]">
            Agricultural Photography Credits
          </h2>
          <p className="text-sm text-[#4A564D]">
            Marketplace crop photographs are sourced under Creative Commons and Public Domain licences via Wikimedia Commons:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4A564D]">
            {PHOTO_CREDITS.map((c) => (
              <li key={c.subject} className="p-3 rounded-xl bg-[#FAF8F3] border border-[#EFECE2]">
                <p className="font-bold text-[#1C241E]">{c.subject}</p>
                <p className="mt-0.5">
                  By {c.author} ({c.licence}) —{" "}
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-[#14452F]"
                  >
                    Wikimedia Commons
                  </a>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
