import frappe
from frappe.query_builder.functions import Lower

from supplier_invoice_types.invoice import EXPENSE_GROUP


@frappe.whitelist()
@frappe.validate_and_sanitize_search_inputs
def expense_supplier_query(doctype, txt, searchfield, start, page_len, filters=None):
    if doctype != "Supplier":
        return []

    filters = frappe.parse_json(filters) or {}
    company = filters.get("company") if isinstance(filters, dict) else None
    supplier = frappe.qb.DocType("Supplier")
    pattern = f"%{txt}%"
    query = (
        frappe.qb.get_query(
            "Supplier",
            fields=["name", "supplier_name"],
            filters={"disabled": 0},
            ignore_permissions=False,
        )
        .where(Lower(supplier.supplier_group) == EXPENSE_GROUP.lower())
        .where(supplier.name.like(pattern) | supplier.supplier_name.like(pattern))
        .orderby(supplier.supplier_name)
        .orderby(supplier.name)
        .limit(page_len)
        .offset(start)
    )
    if company and frappe.get_meta("Supplier").has_field("restrict_to_companies"):
        from erpnext.stock.doctype.company_restriction.company_restriction import (
            get_restriction_criterion,
        )

        query = query.where(get_restriction_criterion("Supplier", [company]))

    return query.run(as_dict=False)
