import frappe
from frappe import _
from frappe.utils import cint

FIELDNAME = "custom_supplier_invoice_type"
STOCK = "Stock Invoice"
EXPENSE = "Expense Invoice"
EXPENSE_GROUP = "Expense"
NON_COMPLIANT = "Non-Compliant Invoice"


def prepare_invoice(doc, method=None):
    default_type = STOCK if doc.is_new() or cint(doc.update_stock) else EXPENSE
    invoice_type = doc.get(FIELDNAME) or default_type
    doc.set(FIELDNAME, invoice_type)
    if invoice_type in (STOCK, EXPENSE, NON_COMPLIANT):
        doc.update_stock = int(invoice_type == STOCK)

    if invoice_type != NON_COMPLIANT:
        return

    doc.flags.dont_auto_add_taxes = True
    doc.set("taxes_and_charges", None)
    doc.set("shipping_rule", None)
    doc.set("taxes", [])
    for item in doc.get("items") or []:
        item.set("item_tax_template", None)
        item.set("item_tax_rate", None)


def validate_invoice(doc, method=None):
    invoice_type = doc.get(FIELDNAME)
    if invoice_type not in (STOCK, EXPENSE, NON_COMPLIANT):
        frappe.throw(_("Select a valid Supplier Invoice Type."))

    if invoice_type == EXPENSE and doc.supplier:
        supplier_group = frappe.db.get_value("Supplier", doc.supplier, "supplier_group")
        if (supplier_group or "").lower() != EXPENSE_GROUP.lower():
            frappe.throw(_("Expense Invoice requires a supplier in the Expense supplier group."))

    if cint(doc.update_stock) != int(invoice_type == STOCK):
        frappe.throw(_("Update Stock must be enabled only for Stock Invoices."))

    if invoice_type == NON_COMPLIANT and (
        doc.get("taxes") or doc.get("taxes_and_charges") or doc.get("shipping_rule")
    ):
        frappe.throw(
            _(
                "ERPNext added taxes or charges to this Non-Compliant Invoice. "
                "Review the applicable tax settings or use Expense Invoice."
            )
        )
