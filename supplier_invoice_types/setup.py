from frappe.custom.doctype.custom_field.custom_field import create_custom_fields

from supplier_invoice_types.invoice import EXPENSE, FIELDNAME, NON_COMPLIANT, STOCK


def install_fields():
    create_custom_fields(
        {
            "Purchase Invoice": [
                {
                    "fieldname": FIELDNAME,
                    "label": "Supplier Invoice Type",
                    "fieldtype": "Select",
                    "options": f"{STOCK}\n{EXPENSE}\n{NON_COMPLIANT}",
                    "default": STOCK,
                    "insert_after": "naming_series",
                    "in_standard_filter": 1,
                    "description": (
                        "Non-Compliant Invoice uses item amounts and omits the "
                        "Purchase Taxes and Charges table, including shipping charges."
                    ),
                },
            ],
        },
        update=True,
    )
