(() => {
    const typeField = "custom_supplier_invoice_type";
    const stockInvoice = "Stock Invoice";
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
            updateVisibility(frm);
            frm.set_df_property("update_stock", "read_only", 1);
        },
        [typeField](frm) {
            updateVisibility(frm);
            return applyInvoiceType(frm);
        },
        validate: applyInvoiceType,
    });
})();
