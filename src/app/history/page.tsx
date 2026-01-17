"use client";

import { useState, useEffect } from "react";

interface Invoice {
  id: string;
  invoice_number: string;
  supplier: string;
  restaurant: string;
  invoice_date: string;
  total_amount: number;
  currency: string;
  items_count: number;
  image_link: string;
  status: string;
  created_time: string;
}

// Notion API endpoint - you'll need to create this API route
const NOTION_DATABASE_ID = "79a69f0d107b4f94a5abc652417705ac";

export default function HistoryPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState({
    restaurant: "all",
    supplier: "",
    dateFrom: "",
    dateTo: "",
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/invoices");
      if (!response.ok) throw new Error("Failed to fetch invoices");
      const data = await response.json();
      setInvoices(data.invoices || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter((inv) => {
    if (filter.restaurant !== "all" && inv.restaurant !== filter.restaurant) return false;
    if (filter.supplier && !inv.supplier.toLowerCase().includes(filter.supplier.toLowerCase())) return false;
    if (filter.dateFrom && inv.invoice_date < filter.dateFrom) return false;
    if (filter.dateTo && inv.invoice_date > filter.dateTo) return false;
    return true;
  });

  const totalAmount = filteredInvoices.reduce((sum, inv) => sum + inv.total_amount, 0);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto mb-4 relative">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <p className="text-foreground/60">Loading invoices...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto mb-4 bg-error/10 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p className="text-foreground/60 mb-4">{error}</p>
        <button
          onClick={fetchInvoices}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Invoice History</h2>
          <p className="text-foreground/60">{filteredInvoices.length} invoices found</p>
        </div>
        <a
          href="/"
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Invoice
        </a>
      </div>

      {/* Filters */}
      <div className="bg-card-bg border border-border rounded-xl p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm text-foreground/60 mb-1">Restaurant</label>
            <select
              value={filter.restaurant}
              onChange={(e) => setFilter({ ...filter, restaurant: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="all">All Restaurants</option>
              <option value="Mae Sri">Mae Sri</option>
              <option value="Pamika Thai">Pamika Thai</option>
              <option value="Garden Room">Garden Room</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-foreground/60 mb-1">Supplier</label>
            <input
              type="text"
              placeholder="Search supplier..."
              value={filter.supplier}
              onChange={(e) => setFilter({ ...filter, supplier: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-sm text-foreground/60 mb-1">From Date</label>
            <input
              type="date"
              value={filter.dateFrom}
              onChange={(e) => setFilter({ ...filter, dateFrom: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-sm text-foreground/60 mb-1">To Date</label>
            <input
              type="date"
              value={filter.dateTo}
              onChange={(e) => setFilter({ ...filter, dateTo: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-card-bg border border-border rounded-xl p-4">
          <p className="text-sm text-foreground/60 mb-1">Total Invoices</p>
          <p className="text-2xl font-bold">{filteredInvoices.length}</p>
        </div>
        <div className="bg-card-bg border border-border rounded-xl p-4">
          <p className="text-sm text-foreground/60 mb-1">Total Amount (CAD)</p>
          <p className="text-2xl font-bold">{formatCurrency(totalAmount, "CAD")}</p>
        </div>
        <div className="bg-card-bg border border-border rounded-xl p-4">
          <p className="text-sm text-foreground/60 mb-1">Total Items</p>
          <p className="text-2xl font-bold">{filteredInvoices.reduce((sum, inv) => sum + inv.items_count, 0)}</p>
        </div>
      </div>

      {/* Invoice Table */}
      {filteredInvoices.length === 0 ? (
        <div className="text-center py-12 bg-card-bg border border-border rounded-xl">
          <svg className="w-16 h-16 mx-auto mb-4 text-foreground/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-foreground/60 mb-4">No invoices found</p>
          <a
            href="/"
            className="inline-block px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover transition-colors"
          >
            Upload Your First Invoice
          </a>
        </div>
      ) : (
        <div className="bg-card-bg border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-foreground/5">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-foreground/60">Invoice #</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground/60">Supplier</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground/60">Restaurant</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground/60">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-foreground/60">Items</th>
                  <th className="text-right px-4 py-3 font-medium text-foreground/60">Amount</th>
                  <th className="text-center px-4 py-3 font-medium text-foreground/60">Image</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-t border-border hover:bg-foreground/5 transition-colors">
                    <td className="px-4 py-3 font-medium">{invoice.invoice_number}</td>
                    <td className="px-4 py-3">{invoice.supplier}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                        invoice.restaurant === "Mae Sri" ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" :
                        invoice.restaurant === "Pamika Thai" ? "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300" :
                        "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
                      }`}>
                        {invoice.restaurant}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground/70">{formatDate(invoice.invoice_date)}</td>
                    <td className="px-4 py-3">{invoice.items_count}</td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatCurrency(invoice.total_amount, invoice.currency)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {invoice.image_link ? (
                        <a
                          href={invoice.image_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          <svg className="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      ) : (
                        <span className="text-foreground/30">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
