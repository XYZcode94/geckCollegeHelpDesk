"use client";

import React, { useEffect, useState, useMemo } from "react";
import BackToHome from "@/components/navigation/BackToHome";
import {
  Utensils,
  Clock,
  Calendar,
  Coffee,
  Sun,
  Sunset,
  Moon,
  AlertCircle,
  Building,
  Loader2,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface MessMenuItem {
  id: string;
  hostelCode: string;
  dayOfWeek: string;
  breakfast: string;
  lunch: string;
  snacks?: string | null;
  dinner: string;
  specialNote?: string | null;
}

interface HostelInfo {
  code: string;
  name: string;
  gender: "MALE" | "FEMALE";
}

const DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
];

const MEAL_TIMINGS = {
  breakfast: "08:00 AM – 09:30 AM",
  lunch: "12:30 PM – 02:30 PM",
  snacks: "05:00 PM – 06:15 PM",
  dinner: "08:00 PM – 09:45 PM",
};

const DEFAULT_HOSTELS: HostelInfo[] = [
  { code: "BH-1", name: "Boys Hostel 1 (Aryabhata)", gender: "MALE" },
  { code: "BH-2", name: "Boys Hostel 2 (Chanakya)", gender: "MALE" },
  { code: "GH-1", name: "Girls Hostel 1 (Gargi)", gender: "FEMALE" },
];

const DEFAULT_MENUS: MessMenuItem[] = [
  {
    id: "m-mon",
    hostelCode: "BH-1",
    dayOfWeek: "MONDAY",
    breakfast: "Aloo Paratha, Curd / Mint Chutney, Seasonal Banana & Milk / Tea",
    lunch: "Arhar Dal Tadka, Seasonal Mixed Sabzi, Steamed Rice, Phulka Roti, Salad & Papad",
    snacks: "Roasted Poha / Biscuits & Hot Milk Tea",
    dinner: "Paneer Butter Masala, Jeera Rice, Tawa Roti, Dal Fry & Gulab Jamun",
    specialNote: "Vegetarian feast dinner with dessert. Advance dinner coupon verification active.",
  },
  {
    id: "m-tue",
    hostelCode: "BH-1",
    dayOfWeek: "TUESDAY",
    breakfast: "Veg Upma / Poha with Peanuts, Boiled Sprouts & Tea",
    lunch: "Rajma Masala, Steamed Rice, Roti, Aloo Bhujia, Dahi & Green Salad",
    snacks: "Veg Pakoda / Samosa & Tea",
    dinner: "Egg Curry / Malai Kofta, Dal Makhani, Roti, Rice & Pickle",
  },
  {
    id: "m-wed",
    hostelCode: "BH-1",
    dayOfWeek: "WEDNESDAY",
    breakfast: "Idli Sambar with Coconut Chutney, Boiled Egg / Banana & Tea",
    lunch: "Chana Dal, Kadai Paneer / Green Veggies, Jeera Rice, Chapati & Raita",
    snacks: "Sweet Corn / Toast & Hot Tea",
    dinner: "Chicken Curry / Paneer Do Pyaza, Steamed Rice, Phulka Roti, Dal & Salad",
    specialNote: "Non-Veg (Chicken) option served with dedicated vegetarian counter separation.",
  },
  {
    id: "m-thu",
    hostelCode: "BH-1",
    dayOfWeek: "THURSDAY",
    breakfast: "Stuffed Puri Bhaji, Pickles & Sweet Milk / Tea",
    lunch: "Kadhi Pakoda, Khichdi / Steamed Rice, Aloo Chokha, Papad & Salad",
    snacks: "Veg Cutlet / Biscuits & Tea",
    dinner: "Mix Veg Handi, Yellow Moong Dal, Roti, Rice & Sewai Kheer",
  },
  {
    id: "m-fri",
    hostelCode: "BH-1",
    dayOfWeek: "FRIDAY",
    breakfast: "Bread Butter / Omelette, Boiled Sprouts & Tea / Milk",
    lunch: "Chole Masala, Bhature / Phulka Roti, Pulao, Boondi Raita & Salad",
    snacks: "Bhel Puri / Salted Peanuts & Tea",
    dinner: "Fish Curry / Shahi Paneer, Dal Tadka, Steamed Rice, Chapati & Salad",
    specialNote: "Fresh river fish procured locally under food safety supervisor inspection.",
  },
  {
    id: "m-sat",
    hostelCode: "BH-1",
    dayOfWeek: "SATURDAY",
    breakfast: "Methi / Plain Thepla with Curd & Pickle, Tea",
    lunch: "Masoor Dal, Seasonal Aloo Gobi, Steamed Basmati Rice, Chapati & Curd",
    snacks: "Onion Pakoda & Tea",
    dinner: "Soyabean Badi Masala, Dal Palak, Roti, Rice & Custard",
  },
  {
    id: "m-sun",
    hostelCode: "BH-1",
    dayOfWeek: "SUNDAY",
    breakfast: "Masala Dosa with Sambar & Chutney, Tea",
    lunch: "Hyderabadi Chicken Biryani / Veg Dum Biryani, Mirchi Salan & Raita",
    snacks: "Tea & Bakery Biscuits",
    dinner: "Light Khichdi / Aloo Shimla Mirch, Dal Fry, Roti & Fruit Salad",
    specialNote: "Sunday Special Grand Feast Lunch scheduled from 12:30 PM to 02:30 PM.",
  },
];

export default function MessSchedulePage() {
  const [menus, setMenus] = useState<MessMenuItem[]>(DEFAULT_MENUS);
  const [hostels, setHostels] = useState<HostelInfo[]>(DEFAULT_HOSTELS);
  const [selectedHostel, setSelectedHostel] = useState<string>("BH-1");
  const [selectedDay, setSelectedDay] = useState<string>("MONDAY");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const todayIndex = new Date().getDay();
    const dayMap = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    setSelectedDay(dayMap[todayIndex]);

    async function loadData() {
      try {
        const res = await fetch("/api/campus/mess");
        const json = await res.json();
        if (json.success) {
          if (json.menus?.length > 0) setMenus(json.menus);
          if (json.hostels?.length > 0) setHostels(json.hostels);
          if (json.availableCodes?.length > 0) {
            setSelectedHostel(json.availableCodes[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load mess data, falling back to static:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const activeMenu = useMemo(() => {
    return (
      menus.find(
        (m) =>
          (m.hostelCode === selectedHostel || m.hostelCode === "ALL") &&
          m.dayOfWeek.toUpperCase() === selectedDay.toUpperCase()
      ) ||
      menus.find((m) => m.dayOfWeek.toUpperCase() === selectedDay.toUpperCase())
    );
  }, [menus, selectedHostel, selectedDay]);

  const activeHostelInfo = useMemo(() => {
    return hostels.find((h) => h.code === selectedHostel) || hostels[0];
  }, [hostels, selectedHostel]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading dining timetables...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <BackToHome fallbackHref="/campus" currentPage="Dining & Mess Schedules" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Central Catering &amp; Food Quality</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif">
                Dining Hall Schedules &amp; Menus
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">
                Weekly rotating four-course dietary timetables across boys and girls residential dining halls.
              </p>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>FSSAI Quality Certified</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar: Select Dining Hall */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3">
              <h2 className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
                Select Dining Wing
              </h2>

              <div className="space-y-1.5">
                {hostels.map((h) => {
                  const isSelected = h.code === selectedHostel;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedHostel(h.code)}
                      className={`w-full min-h-11 flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary font-bold shadow-xs"
                          : "bg-background border-border/80 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">{h.code}</span>
                          <span className="text-xs truncate">{h.name}</span>
                        </div>
                        <span className={`text-[10px] block mt-0.5 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                          {h.gender === "MALE" ? "Boys Resident Wing" : "Girls Resident Wing"}
                        </span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected ? "text-primary-foreground translate-x-0.5" : "text-muted-foreground/60"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Operating Timetable Card */}
              <div className="pt-3 border-t border-border/80 space-y-2">
                <span className="text-[11px] font-bold text-foreground flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary" /> Daily Service Hours
                </span>
                <div className="space-y-1.5 text-[11px] text-muted-foreground">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>Breakfast:</span>
                    <strong className="text-foreground font-mono">{MEAL_TIMINGS.breakfast}</strong>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>Lunch:</span>
                    <strong className="text-foreground font-mono">{MEAL_TIMINGS.lunch}</strong>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>Evening Snacks:</span>
                    <strong className="text-foreground font-mono">{MEAL_TIMINGS.snacks}</strong>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>Dinner:</span>
                    <strong className="text-foreground font-mono">{MEAL_TIMINGS.dinner}</strong>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Section: Day Selector + Meal Breakdown */}
          <section className="lg:col-span-8 space-y-6 min-w-0">
            {/* Day Switcher Carousel */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {DAYS.map((day) => {
                const isSelected = day === selectedDay;
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-card border-border hover:bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Selected Meal Panel */}
            {activeMenu ? (
              <div className="space-y-4">
                {/* Active Header Banner */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border border-border bg-card shadow-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0">
                      <Calendar className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-foreground font-serif">
                        {selectedDay} Meal Plan
                      </h3>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {activeHostelInfo?.name || selectedHostel} Central Mess
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-accent border border-primary/20 text-primary text-[11px] font-bold shrink-0">
                    Active Roster
                  </span>
                </div>

                {/* 4 Course Meal Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Breakfast */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <Coffee className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-foreground">Breakfast</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {MEAL_TIMINGS.breakfast}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.breakfast}
                      </p>
                    </div>
                  </div>

                  {/* Lunch */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <Sun className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-foreground">Lunch</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {MEAL_TIMINGS.lunch}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.lunch}
                      </p>
                    </div>
                  </div>

                  {/* Evening Snacks */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <Sunset className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-foreground">Snacks &amp; Tea</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {MEAL_TIMINGS.snacks}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.snacks || "Tea with fresh hot seasonal snacks and biscuits."}
                      </p>
                    </div>
                  </div>

                  {/* Dinner */}
                  <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                            <Moon className="h-4 w-4" />
                          </div>
                          <span className="text-xs font-bold text-foreground">Dinner</span>
                        </div>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {MEAL_TIMINGS.dinner}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-foreground leading-relaxed break-words font-medium">
                        {activeMenu.dinner}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dietary Advisory */}
                {activeMenu.specialNote && (
                  <div className="flex items-start gap-2.5 p-4 rounded-2xl bg-accent/30 border border-primary/20 text-xs text-foreground">
                    <AlertCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-primary block mb-0.5">Special Dietary Advisory:</strong>
                      <span className="text-muted-foreground">{activeMenu.specialNote}</span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-card space-y-2">
                <Utensils className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
                <h4 className="text-sm font-bold text-foreground">No Menu Configured for this Day</h4>
                <p className="text-xs text-muted-foreground">
                  The mess committee has not finalized meal entries for {selectedDay} in {selectedHostel}.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}