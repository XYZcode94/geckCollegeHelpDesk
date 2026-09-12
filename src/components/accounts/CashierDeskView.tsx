"use client";

import React, { useState } from "react";
import { CollectDuesModal } from "@/components/accounts/CollectDuesModal";
import {
  Search,
  Filter,
  Receipt,
  FileCheck2,
  Clock3,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { FeeRecordItem, PaymentStatus } from "@/types/accounts";

interface Props {
  initialRecords: FeeRecordItem[];
}

export function CashierDeskView({ initialRecords }: Props) {
  const [records, setRecords] = useState<FeeRecordItem[]>(initialRecords);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<FeeRecordItem | null>(null);
  const [statusFilter, setStatusFilter] = useState<"ALL" | PaymentStatus>("ALL");

  const handleRecordUpdated = (updatedRecord: FeeRecordItem) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === updatedRecord.id ? { ...r, ...updatedRecord } : r))
    );
  };

  const filteredRecords = records.filter((r) => {
    const matchesStatus =
      statusFilter === "ALL" ? true : r.status === statusFilter;
    const cleanQ = searchQuery.toLowerCase();
    const matchesQuery =
      r.student.fullName.toLowerCase().includes(cleanQ) ||
      r.student.rollNo.toLowerCase().includes(cleanQ) ||
      (r.receiptNumber && r.receiptNumber.toLowerCase().includes(cleanQ)) ||
      r.feeType.toLowerCase().includes(cleanQ);

    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student, roll no, receipt, or fee type..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-600"
          />
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          {(["ALL", "PENDING", "PARTIAL", "PAID"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                statusFilter === tab
                  ? "bg-white text-amber-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3.5 px-4">Student Details</th>
                <th className="py-3.5 px-4">Fee Head</th>
                <th className="py-3.5 px-4">Total Assessed</th>
                <th className="py-3.5 px-4">Paid to Date</th>
                <th className="py-3.5 px-4">Remaining Due</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Cashier Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No fee records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{item.student.fullName}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {item.student.rollNo} · {item.student.department}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800 block">
                        {item.feeType.replace("_", " ")}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Sem {item.semester} ({item.academicYear})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-700">
                      ₹{item.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-emerald-600">
                      ₹{item.paidAmount.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <span className={item.dueAmount > 0 ? "text-rose-600" : "text-slate-400"}>
                        ₹{item.dueAmount.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          item.status === "PAID"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.status === "PARTIAL"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.dueAmount > 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(item)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] transition shadow-xs cursor-pointer"
                        >
                          Collect Dues
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-emerald-600 font-bold">
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedRecord && (
        <CollectDuesModal
          record={selectedRecord}
          onSuccess={handleRecordUpdated}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
}