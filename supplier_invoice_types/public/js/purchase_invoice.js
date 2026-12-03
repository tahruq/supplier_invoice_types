(() => {
    const typeField = "custom_supplier_invoice_type";
    const stockInvoice = "Stock Invoice";
    const expenseInvoice = "Expense Invoice";
    const expenseGroup = "Expense";
    const nonCompliant = "Non-Compliant Invoice";
    const taxFields = [
        "taxes_section",
        "tax_category",
        "taxes_and_charges",
        "shipping_rule",
        "section_break_51",
        "taxes",
        "totals",
        "sec_tax_breakup",
        "other_charges_calculation",
    ];
    const originalVisibility = new WeakMap();
    const supplierQueries = new WeakMap();

    function configureSupplierQuery(frm) {
        const supplier = frm.get_field("supplier");
        const baseQuery = supplier.get_query;
        if (supplierQueries.get(frm) && supplierQueries.get(frm) === baseQuery) return;

        const query = function (...args) {
            const result = baseQuery?.apply(this, args);
            if (frm.doc[typeField] !== expenseInvoice) return result;

            const options = typeof result === "string" ? { query: result } : (result || {});
            const filters = Array.isArray(options.filters)
                ? [...options.filters, ["Supplier", "supplier_group", "=", expenseGroup]]
                : { ...options.filters, supplier_group: expenseGroup };
            return { ...options, filters, query: "supplier_invoice_types.supplier_search.expense_supplier_query" };
        };

        frm.set_query("supplier", query);
        supplierQueries.set(frm, query);
    }

    function updateVisibility(frm) {
        const hideTaxes = frm.doc[typeField] === nonCompliant;
        if (hideTaxes && !originalVisibility.has(frm)) {
            originalVisibility.set(
                frm,
                Object.fromEntries(taxFields.map((field) => [field, frm.get_field(field).df.hidden]))
            );
        }

        const visibility = originalVisibility.get(frm);
        if (!visibility) return;

        for (const field of taxFields) {
            frm.set_df_property(field, "hidden", hideTaxes ? 1 : visibility[field]);
        }
        if (!hideTaxes) originalVisibility.delete(frm);
    }

    function clearPurchaseCharges(frm) {
        if (frm.doc.docstatus !== 0 || frm.doc[typeField] !== nonCompliant) return;

        const hasCharges = frm.doc.taxes?.length || frm.doc.taxes_and_charges || frm.doc.shipping_rule;
        if (!hasCharges) return;

        frm.set_value({ taxes_and_charges: null, shipping_rule: null });
        frm.clear_table("taxes");
        frm.refresh_field("taxes");
        frm.cscript.calculate_taxes_and_totals();
    }

    function applyInvoiceType(frm) {
        if (frm.doc.docstatus !== 0) return;

        const updateStock = frm.doc[typeField] === stockInvoice ? 1 : 0;
        return frm.set_value("update_stock", updateStock).then(() => {
            clearPurchaseCharges(frm);
        });
    }

    frappe.ui.form.on("Purchase Invoice", {
        refresh(frm) {
            configureSupplierQuery(frm);
            updateVisibility(frm);
            frm.set_df_property("update_stock", "read_only", 1);
            if (frm.is_new() && frm.doc[typeField] === stockInvoice && !frm.doc.update_stock) {
                return applyInvoiceType(frm);
            }
        },
        [typeField](frm) {
            configureSupplierQuery(frm);
            const supplier = frm.get_field("supplier");
            if (supplier.$input?.cache) supplier.$input.cache = {};
            supplier.awesomplete?.close();
            updateVisibility(frm);
            return applyInvoiceType(frm);
        },
        validate: applyInvoiceType,
    });
})();
