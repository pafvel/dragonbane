import DoDItemBaseSheet from "./item-base-sheet.js";
import DoD_Utility from "../../utility.js";

export default class DoDSpellSheet extends DoDItemBaseSheet {

    static type = 'spell';

    static DEFAULT_OPTIONS =  {
        classes: [this.type],
    };

    static PARTS = {
        header: { scrollable: [''], template: `systems/dragonbane/templates/parts/item-sheet-header.hbs`},
        tabs: { scrollable: [''], template: `systems/dragonbane/templates/parts/item-sheet-tabs.hbs`},
        details: { scrollable: [''], template: 'systems/dragonbane/templates/parts/item-sheet-spell.hbs' },
        description: { scrollable: [''], template: 'systems/dragonbane/templates/parts/item-sheet-description.hbs' },
        effects: { scrollable: [''], template: 'systems/dragonbane/templates/parts/item-sheet-effects.hbs' },
    }

    // override to set "description" as initial tab
    static TABS = {
        ...super.TABS,
        primary: {
            ...super.TABS.primary,
            initial: "description"
        }
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);

        context.enableRange = !["touch", "personal"].includes(this.item.system.rangeType);
        if(!context.enableRange) {
            context.system.range = "";
        }
        return context;
    }

    async _onRender(context, options) {
        await super._onRender(context, options);

        if (!this.item.isOwner) return;

        const html = $(this.element);

        html.off("change", ".edit-school");
        html.on("change", ".edit-school", this._onEditSchool.bind(this));
    }

    _onEditSchool(event) {
        event.preventDefault();
        let element = event.currentTarget;
        let field = element.dataset.field;
        let item = this.item;

        // replace input with localized string if it matches a general school name
        if (DoD_Utility.isGeneralMagicSchool(element.value)) {
            const school = element.value;
            element.value = "DoD.spell.general";
            return item.update({ [field]: school});
        }
        return item.update({ [field]: element.value});
    }
}