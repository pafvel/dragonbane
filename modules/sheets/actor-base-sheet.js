import DoD_Utility from "../utility.js";
import * as DoDChat from "../chat.js";
import DoDSkillTest from "../tests/skill-test.js";
import DoDSpellTest from "../tests/spell-test.js";
import DoDWeaponTest from "../tests/weapon-test.js";
import DoDOptionalRuleSettings from "../apps/optional-rule-settings.js";
import DoDActorSettings from "../apps/actor-settings.js";
import { getSortedSpells } from "../utility/spell-sort.js";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

export default class DoDActorBaseSheet extends HandlebarsApplicationMixin(ActorSheetV2) {

    #keydownListener = null; // Keydown listener to handle delete/backspace key
    #focusElement = null; // Element that has focus and can be deleted with delete/backspace key

    static DEFAULT_OPTIONS = {
        actions: {
            editItem: { handler: this.prototype._onItemEdit, buttons: [0,2] },
            createItem: this.prototype._onItemCreate,
            deleteItem: this.prototype._onItemDelete,
            editEffect: { handler: this.prototype._onEffectEdit, buttons: [0,2] },
            skillRoll: { handler: this.prototype._onSkillRoll, buttons: [0,2] },
            useAbility: { handler: this.prototype._onUseAbility, buttons: [0,2] },
            useEnchantment: { handler: this.prototype._onUseEnchantment, buttons: [0,2] },
            hitPointClick: { handler: this.prototype._onHitPointClick, buttons: [0,2] },
            willPointClick: { handler: this.prototype._onWillPointClick, buttons: [0,2] },
            rollDamage: { handler: this.prototype._onDamageRoll, buttons: [0,2] },
            rollHealingTime: { handler: this.prototype._onHealingTimeRoll, buttons: [0,2] },
            sortSpells: this.prototype._onSortSpells,
        }
    };

    constructor(options = {}, ...args) {
        super(options, ...args);
        this.#focusElement = null;
    }

    async _onFirstRender(context, options) {
        await super._onFirstRender(context, options);
        this.#keydownListener = this.#onKeydown.bind(this);
        document.addEventListener("keydown", this.#keydownListener);

        this._createContextMenu(this._getItemContextOptions, "[data-action='itemControls']", {
            eventName: "click",
            fixed: true,
            hookName: "getItemContextOptions",
            parentClassHooks: false
        });
    }

    _getItemContextOptions() {
        return [
            {
                label: "CONTROLS.CommonOpenSheet",
                icon: '<i class="fa-solid fa-suitcase"></i>',
                visible: li => {
                    return li.dataset.itemId || li.dataset.effectUuid;
                },
                onClick: (_event, li) => {
                    const itemId = li.dataset.itemId;
                    if (itemId !== undefined) {
                        const item = this.actor.items.get(itemId);
                        return item.sheet.render(true);
                    } else {
                        const effectUuid = li.dataset.effectUuid;
                        const effect = Array.from(this.actor.allApplicableEffects()).find(e => e.uuid === effectUuid);
                        return effect?.sheet.render(true);
                    }
                }
            },
            {
                label: "DoD.skill.trainWithTeacher",
                icon: `<i title="${game.i18n.localize("DoD.skill.trainWithTeacherTooltip")}" class="fa-solid fa-graduation-cap"></i>`,
                visible: li => {
                    if (!this.actor.isCharacter || !this.actor.isOwner) return false;
                    if (!li.dataset.itemId) return false;
                    const item = this.actor.items.get(li.dataset.itemId);
                    return item?.type === "skill" && !item.system.taught && item.system.value < 18;
                },
                onClick: async (_event, li) => {
                    const itemId = li.dataset.itemId;
                    const skillItem = this.actor.items.get(itemId);
                    if (!skillItem || skillItem.system.taught) return;

                    // Make roll
                    const roll = await new Roll("D20").roll({});
                    const advance = Math.min(CONFIG.DoD.skillMaximum, roll.result) > skillItem.system.value;
                    const flavorText = advance ?
                        game.i18n.format("DoD.skill.advancementSuccess", {
                            skill: skillItem.name,
                            old: skillItem.system.value,
                            new: skillItem.system.value + 1
                        }) :
                        game.i18n.format("DoD.skill.advancementFail", { skill: skillItem.name });

                    const msg = await roll.toMessage({
                        user: game.user.id,
                        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
                        flavor: flavorText
                    });

                    if (advance) {
                        if (game.dice3d) {
                            game.dice3d.waitFor3DAnimationByMessageID(msg.id).then(
                                () => skillItem.update({
                                    "system.value": skillItem.system.value + 1,
                                    "system.taught": true
                                }));
                        } else {
                            await skillItem.update({
                                "system.value": skillItem.system.value + 1,
                                "system.taught": true
                            });
                        }
                    }
                }
            },
            {
                label: "DoD.item-sheet.postToChat",
                icon: '<i class="fa-solid fa-message"></i>',
                visible: li => !!li.dataset.itemId,
                onClick: (_event, li) => {
                    const item = this.actor.items.get(li.dataset.itemId);
                    return item?.toChatCard();
                }
            },
            {
                label: "SIDEBAR.Duplicate",
                icon: '<i class="fa-regular fa-copy"></i>',
                visible: li => {
                    if (li.dataset.itemId && this.actor.isOwner) {
                        const item = this.actor.items.get(li.dataset.itemId);
                        return !!item?.isInventoryItem;
                    }
                    return false;
                },
                onClick: (_event, li) => {
                    const original = this.actor.items.get(li.dataset.itemId);
                    const data = { name: game.i18n.format("DOCUMENT.CopyOf", { name: original.name }) };
                    if (original.isWearable) {
                        data["system.worn"] = original.system.worn && this.actor.canEquip(original);
                    }
                    if (original.system.schema.has("memento")) {
                        data["system.memento"] = false;
                    }
                    return original.clone(data, { save: true, addSource: true });
                }
            },
            {
                label: "CONTROLS.CommonDelete",
                icon: '<i class="fa-solid fa-trash"></i>',
                visible: li => {
                    if (li.dataset.itemId) {
                        return this.actor.isOwner;
                    }
                    if (li.dataset.effectUuid && li.dataset.parentId) {
                        return li.dataset.parentId === this.actor.id && this.actor.isOwner;
                    }

                },
                onClick: async (_event, li) => {
                    const itemId = li.dataset.itemId;
                    if (itemId !== undefined) {
                        const item = this.actor.items.get(itemId);
                        return this._onDeleteItem(item, itemId);
                    } else {
                        const effectUuid = li.dataset.effectUuid;
                        const effect = await fromUuid(effectUuid);
                        if (await this._itemDeleteDialog(effect)) {
                            return effect.delete();
                        }
                    }
                }
            },
        ];
    }

    async _preClose(options) {
        if (this.#keydownListener) document.removeEventListener("keydown", this.#keydownListener);
        this.#keydownListener = null;
        await super._preClose(options);
    }

    #onKeydown(event) {
        if ((event.code === "Delete" || event.code === "Backspace") && this.#focusElement) {
            // Don't delete items if an input element has focus
            if (event.currentTarget?.activeElement.nodeName.toLowerCase() === "input") {
                return;
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            const itemId = this.#focusElement.dataset.itemId;
            const item = this.actor.items.get(itemId);

            this.#focusElement = null;

            if (item.type === "skill") {
                return item.update({ ["system.value"]: 0 });
            } else {
                return this._onDeleteItem(item, itemId);
            }
        }
    }

    async _onDeleteItem(item, itemId) {
        let flavor = "";
        if (item.isKinAbility) {
            flavor = game.i18n.localize("DoD.ui.dialog.deleteKinAbility");
        } else if (item.isProfessionAbility) {
            flavor = game.i18n.localize("DoD.ui.dialog.deleteProfessionAbility");
        }

        const ok = await this._itemDeleteDialog(item, flavor);
        if (!ok) {
            return;
        }

        if (item.isKinAbility) {
            await item.actor.kin?.removeAbility(item.name);
        } else if (item.isProfessionAbility) {
            await item.actor.profession?.removeAbility(item.name);
        }

        return this.actor.deleteEmbeddedDocuments("Item", [itemId]);
    }

    async _itemDeleteDialog(item, flavor = "") {
        const content = (flavor ? "<p>" + flavor + "</p>" : "") + game.i18n.format("DoD.ui.dialog.deleteItemContent", { item: item.name });
        const itemType = item.documentName === "ActiveEffect" ? game.i18n.localize("DoD.ui.character-sheet.effect") : game.i18n.localize("TYPES.Item." + item.type);
        const title = game.i18n.format("DoD.ui.dialog.deleteItemTitle", { item: itemType });

        return await foundry.applications.api.DialogV2.confirm({
            window: { title: title },
            content: content,
        });
    }

    _formatActiveEffectProperties() {
        // Format property if affected by active effects
        const elements = this.element.querySelectorAll(".active-effect-property");
        for (const e of elements) {
            const propertyName = e.dataset.property;
            if (!propertyName) {
                continue;
            }
            let value = foundry.utils.getProperty(this.actor, propertyName + ".value");
            let max = foundry.utils.getProperty(this.actor, propertyName + ".max");
            let base = foundry.utils.getProperty(this.actor, propertyName + ".base");

            // Style if affected by active effect
            // If the property has a max value, then use it to compare with base ("value" is the current value)
            if (max) {
                value = max;
            }

            if (value === base) continue;

            // Set title
            let title = $(e).attr("title");
            if (title == undefined) {
                title = "";
            } else {
                title += "\r";
            }
            if (propertyName.startsWith("system.damageBonus")) {
                title += game.i18n.format("DoD.ui.character-sheet.baseValue", { value: CONFIG.DoD.dice[base] });
            } else {
                title += game.i18n.format("DoD.ui.character-sheet.baseValue", { value: base });
            }
            $(e).attr("title", title);

            // Prepare strings
            if (typeof value === "string" || value instanceof String) {
                value = value.toLowerCase();
            }
            if (typeof base === "string" || base instanceof String) {
                base = base.toLowerCase();
            }

            // Hande damage bonus special case
            if (propertyName.startsWith("system.damageBonus")) {
                const entries = Object.entries(CONFIG.DoD.dice);
                value = entries.findIndex(e => e[0] == value);
                base = entries.findIndex(e => e[0] == base);
            }

            // Apply styling
            if (value > base) {
                $(e).addClass("value-increased");
            } else if (value < base) {
                $(e).addClass("value-decreased");
            }
        }
    }

// event handlers
#handlers = {};

async _onRender(context, options) {
    await super._onRender(context, options);

    this._formatActiveEffectProperties();

    const html = $(this.element);

    this.#handlers = {
        ...(this.#handlers ?? {}),

        editAttribute: this._onEditAttribute.bind(this),
        focusAttribute: this._onFocusAttribute.bind(this),
        blurAttribute: this._onBlurAttribute.bind(this),

        editResource: this._onEditResource.bind(this),
        focusResource: this._onFocusResource.bind(this),
        blurResource: this._onBlurResource.bind(this),
        
        editCurrentHp: this._onEditCurrentHp.bind(this),
        editCurrentWp: this._onEditCurrentWp.bind(this),

        inlineEdit: this._onInlineEdit.bind(this),

        mouseEnterDeleteKey: (event) => { this.#focusElement = event.currentTarget; },
        mouseLeaveDeleteKey: (_event) => { this.#focusElement = null; }
    };

    if (this.actor.isOwner) {
        html.off("mouseenter", ".item-delete-key");
        html.on("mouseenter", ".item-delete-key", this.#handlers.mouseEnterDeleteKey);

        html.off("mouseleave", ".item-delete-key");
        html.on("mouseleave", ".item-delete-key", this.#handlers.mouseLeaveDeleteKey);

        html.off("change", ".attribute-input");
        html.on("change", ".attribute-input", this.#handlers.editAttribute);

        html.off("focus", ".attribute-input");
        html.on("focus", ".attribute-input", this.#handlers.focusAttribute);

        html.off("blur", ".attribute-input");
        html.on("blur", ".attribute-input", this.#handlers.blurAttribute);

        html.off("change", ".hit-points-max-label");
        html.on("change", ".hit-points-max-label", this.#handlers.editResource);

        html.off("focus", ".hit-points-max-label");
        html.on("focus", ".hit-points-max-label", this.#handlers.focusResource);

        html.off("blur", ".hit-points-max-label");
        html.on("blur", ".hit-points-max-label", this.#handlers.blurResource);

        html.off("change", ".hit-points-current-label");
        html.on("change", ".hit-points-current-label", this.#handlers.editCurrentHp);

        html.off("focus", ".will-points-max-label");
        html.on("focus", ".will-points-max-label", this.#handlers.focusResource);

        html.off("blur", ".will-points-max-label");
        html.on("blur", ".will-points-max-label", this.#handlers.blurResource);

        html.off("change", ".will-points-max-label");
        html.on("change", ".will-points-max-label", this.#handlers.editResource);

        html.off("change", ".will-points-current-label");
        html.on("change", ".will-points-current-label", this.#handlers.editCurrentWp);

        html.off("change", ".inline-edit");
        html.on("change", ".inline-edit", this.#handlers.inlineEdit);
    }
}

    async enrich(html) {
        if (html) {
            return await CONFIG.DoD.TextEditor.enrichHTML(html, {
                secrets: this.actor.isOwner,
                relativeTo: this.document,
                async: true
            });
        } else {
            return html;
        }
    }

    _configureRenderParts(options) {
        const parts = super._configureRenderParts(options);

        // Users with limited permission only see the limited part
        if (this.actor.limited) {
            return { limited: parts.limited };
        }
        delete parts.limited;
        return parts;
    }

    _canRender(options) {
        // Close an open sheet if the user no longer has permission to view it
        if (this.rendered && !this.isVisible) {
            this.close();
            return false;
        }
        return super._canRender(options);
    }

    _replaceHTML(result, content, options) {
        // Remove parts that are no longer configured, e.g. when switching to or from limited permission
        const partIds = Object.keys(this._configureRenderParts(options));
        for (const element of content.querySelectorAll(":scope > [data-application-part]")) {
            if (!partIds.includes(element.dataset.applicationPart)) element.remove();
        }
        super._replaceHTML(result, content, options);
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);

        context.owner = this.actor.isOwner;
        context.observer = this.actor.isObserver;
        context.actor = this.actor;
        context.system = this.actor.system;
        context.config = CONFIG.DoD;

        // Enriched text fields
        context.descriptionHTML = await this.enrich(context.system.description);

        // Limited permission only shows the limited part
        if (this.actor.limited) return context;

        // HP widget data
        context.maxHP = this.actor.system.hitPoints.max;
        context.currentHP = this.actor.system.hitPoints.value;
        context.lostHP = context.maxHP - context.currentHP;
        context.fillHP = context.maxHP < 11 ? 11 - context.maxHP : 0; // needed for layout
        context.largeHP = context.maxHP > 40; // switch to large hp widget

        // WP widget data
        if (this.actor.system.willPoints !== undefined) {
            context.hasWillpower = this.actor.system.willPoints.max > 0 || context.actor.hasAbilities || context.actor.hasSpells > 0 || !DoDActorSettings.hideNpcWpWidget;
            if (context.hasWillpower) {
                context.maxWP = this.actor.system.willPoints.max;
                context.currentWP = this.actor.system.willPoints.value;
                context.lostWP = context.maxWP - context.currentWP;
                context.fillWP = context.maxWP < 11 ? 11 - context.maxWP : 0; // needed for layout
                context.largeWP = context.maxWP > 40; // switch to large wp widget
            }
        }

        this._prepareItems(context);
        this._prepareEncumbrance(context);
        this._prepareEffects(context);

        if (this.actor.system.maxPreparedSpells?.value !== undefined) {
            context.maxPreparedSpells = this.actor.system.maxPreparedSpells.value;
            context.numPreparedSpells = context.spells.filter(s => s.system.memorized).length;
            context.overPreparedSpells = context.numPreparedSpells > context.maxPreparedSpells;
        }

        return context;
    }

    // add support for droping roll tables
    async _onDropDocument(event, document) {
        let result = await super._onDropDocument(event, document);
        if (!result) {
            if (document.documentName === "RollTable") {
                result = await this._onDropRollTable(event, document);
            }
        }         
        return result;
    }

    async _onDropRollTable(_event, _document) {
        return null; // Continue
    }

    // handle dropping of folders containing items
    async _onDropFolder(event, folder) {
        if (!this.actor.isOwner) return null;
        if (folder.type !== "Item") return null;

        const results = [];

        const addFolderItems = async (currentFolder) => {
            let items = currentFolder.contents;
            const pack = currentFolder.compendium;

            if (pack && currentFolder.contents.length) {
                const ids = currentFolder.contents.map(i => i._id);
                items = await pack.getDocuments({ _id__in: ids });
            }

            for (const item of items) {
                const result = await this._onDropItem(event, item);
                if (result) results.push(result);
            }

            for (const child of currentFolder.children) {
                await addFolderItems(child.folder);
            }
        };

        await addFolderItems(folder);
        return results.length ? results : null;
    }   

    // Re-implements super._onDropItem and adds update data to prevent multiple data changes
    async _onDropItemUpdate(event, item, update) {
        if (!this.actor.isOwner) return null;
        if (this.actor.uuid === item.parent?.uuid) {
            const result = await this._onSortItem(event, item);
            return result?.length ? item : null;
        }
        const keepId = !this.actor.items.has(item.id);
        const itemData = foundry.utils.mergeObject(item.toObject(), update);
        const result = await Item.implementation.create(itemData, { parent: this.actor, keepId });
        return result ?? null;
    }


    async _onDropInventoryItem(event, item) {
        if (!this.actor.isOwner) return null;
        if (!item?.isInventoryItem) return null;

        const dropTarget = event.target.closest(".item-list")?.dataset.droptarget;
        let itemData = item.toObject();

        // Default to inventory
        itemData.system.memento = false;
        itemData.system.storage = false;
        itemData.system.worn = false;

        // Handle inventory sorting within the same Actor
        if (this.actor.uuid === item.parent?.uuid) {

            if (dropTarget === "weapon" && item.type === "weapon") {
                // Equip weapon
                if (this.actor.canEquipWeapon() || item.hasWeaponFeature("unarmed")) {
                    itemData.system.worn = true;
                    if (item.system.quantity > 1) {
                        await item.update({ ["system.quantity"]: item.system.quantity - 1 });
                        itemData.system.quantity = 1;
                        const created = await this.actor.createEmbeddedDocuments("Item", [itemData]);
                        return this._onDropItemUpdate(event, created[0]);
                    }
                } else {
                    DoD_Utility.WARNING("DoD.WARNING.maxWeaponsEquipped");
                    return null; // do nothing
                }
            } else if (dropTarget === "armor" && item.type === "armor" && !item.system.worn) {
                await this.actor.system.equippedArmor?.update({ ["system.worn"]: false });
                itemData.system.worn = true;
                if (item.system.quantity > 1) {
                    await item.update({ ["system.quantity"]: item.system.quantity - 1 });
                    itemData.system.quantity = 1;
                    const created = await this.actor.createEmbeddedDocuments("Item", [itemData]);
                    return this._onDropItemUpdate(event, created[0]);
                }
            } else if (dropTarget === "helmet" && item.type === "helmet" && !item.system.worn) {
                await this.actor.system.equippedHelmet?.update({ ["system.worn"]: false });
                itemData.system.worn = true;
                if (item.system.quantity > 1) {
                    await item.update({ ["system.quantity"]: item.system.quantity - 1 });
                    itemData.system.quantity = 1;
                    const created = await this.actor.createEmbeddedDocuments("Item", [itemData]);
                    return this._onDropItemUpdate(event, created[0]);
                }
            } else if (dropTarget === "memento" && !item.system.memento) {
                // Remove old memento
                const memento = this.actor.items.contents.find(i => i.system.memento);
                await memento?.update({ ["system.memento"]: false });
                itemData.system.memento = true;
            } else if (dropTarget === "inventory" || dropTarget === "tiny" || dropTarget === "storage") {
                if (dropTarget === "storage") {
                    itemData.system.storage = true;
                }
                const stack = this.actor.findStackableItem(item, itemData);
                if (stack) {
                    // Item already exists in inventory, increase quantity and delete the original item
                    const itemQuantity = item.system.quantity + stack.system.quantity;
                    await this.actor.deleteEmbeddedDocuments("Item", [item.id]);
                    await stack.update({ ["system.quantity"]: itemQuantity });
                    return null;
                }
            }
            // Update item in actor
            await item.update(itemData);
            const result = await this._onSortItem(event, item);
            return result?.length ? item : null;
        } else {
            // Handle inventory items dropped from external sources
            if (dropTarget === "storage") {
                itemData.system.storage = true;
            } else if (dropTarget !== "inventory" && item.system.quantity === 1) {
                // If not dropped at storage or inventory, try to equip
                if (item.type === "weapon" && (this.actor.canEquipWeapon() || item.hasWeaponFeature("unarmed"))
                    || item.type === "armor" && !this.actor.system.equippedArmor
                    || item.type === "helmet" && !this.actor.system.equippedHelmet) {
                    itemData.system.worn = true;
                }
            }
            // Don't replace memento
            if (item.system.memento && !this.actor.items.contents.find(i => i.system.memento)) {
                itemData.system.memento = true;
            }

            // if not equipped, try to stack
            if (!itemData.system.worn) {
                const stack = this.actor.findStackableItem(item, itemData);
                if (stack) {
                    // Item already exists in inventory, increase quantity and forget the original item
                    const itemQuantity = item.system.quantity + stack.system.quantity;
                    await stack.update({ ["system.quantity"]: itemQuantity });
                    return null;
                }
            }
            // Handle item drop with extra data
            return this._onDropItemUpdate(event, item, itemData);
        }
    }


    async _onDropItem(event, item) {
        if (!this.actor.isOwner) return null;

        if (item?.isInventoryItem) {
            return this._onDropInventoryItem(event, item);
        }

        if (item.type === "kin") {
            // Remove kin and kin abilities
            await this.actor.removeKin();
        }

        if (item.type === "profession") {
            // Remove profession and profession abilities
            await this.actor.removeProfession();
        }

        // Create the owned item
        const createdItem = await super._onDropItem(event, item);

        // Update kin and kin abilities
        if (item.type === "kin") {
            await this.actor.updateKinAbilities();
        }

        // Update profession and profession abilities
        if (item.type === "profession") {
            let missingSkills = await this.actor.updateProfession();
            for (const skillName of missingSkills) {
                const skill = await DoD_Utility.findSkill(skillName);
                if (skill && (skill.system.skillType === "secondary" || skill.system.skillType === "magic")) {
                    await this.actor.createEmbeddedDocuments("Item", [skill.toObject()]);
                    DoD_Utility.INFO("DoD.INFO.professionSkillAdded", { skill: skillName });
                } else {
                    DoD_Utility.WARNING("DoD.WARNING.professionSkill", { skill: skillName });
                }
            }
        }
        return createdItem;
    }

    async _onSortSpells(_event, target) {
        if (!this.isEditable) return;

        const key = target.dataset.sortKey;
        if (!["rank", "school", "name"].includes(key)) return;
        const priority = this.actor.getFlag("dragonbane", "spellSortPriority") ?? [];
        const idx = priority.findIndex(p => p.key === key);
        if (idx === -1) {
            priority.push({ key, direction: "asc" });
        } else if (priority[idx].direction === "asc") {
            priority[idx].direction = "desc";
        } else {
            priority.splice(idx, 1);
        }
        await this.actor.setFlag("dragonbane", "spellSortPriority", priority);
    }

    _onItemEdit(event, target) {
        event.preventDefault();
        let element = target;
        let itemId = element.closest(".sheet-table-data").dataset.itemId;
        let item = this.actor.items.get(itemId);

        item?.sheet.render(true);
    }

    async _onItemCreate(event, target) {
        event.preventDefault();

        if (!this.actor.isOwner) return;

        const element = target;
        const type = element.dataset.type;

        // Create effect
        if (type === "effect") {
            return this.actor.createEmbeddedDocuments("ActiveEffect", [{
                label: game.i18n.localize("DoD.effect.new"),
                name: game.i18n.localize("DoD.effect.new"),
                icon: "icons/svg/aura.svg",
                origin: this.actor.uuid,
                disabled: false
            }]);
        }

        // Create item
        let itemData = {
            name: game.i18n.localize(`DoD.${type}.new`),
            type: element.dataset.type
        };

        // If there are available slots, equip weapons, armor and helmet
        if (type === "weapon" || type === "armor" || type === "helmet") {
            itemData.system = {};
            itemData.system.worn =
                itemData.type === "weapon" && this.actor.canEquipWeapon()
                || itemData.type === "armor" && !this.actor.system.equippedArmor
                || itemData.type === "helmet" && !this.actor.system.equippedHelmet;
        }

        // If the create button is in the storage section, mark the item as stored
        if (element.classList && element.classList.contains("storage")) {
            itemData.system = itemData.system || {};
            itemData.system.storage = true;
            if (itemData.system.worn !== undefined) itemData.system.worn = false;
            if (itemData.system.memento !== undefined) itemData.system.memento = false;
        }

        // If the create button is in the tiny items section, mark the item as zero weight
        if (element.classList && element.classList.contains("tiny")) {
            itemData.system = itemData.system || {};
            itemData.system.weight = 0;
        }

        return this.actor.createEmbeddedDocuments("Item", [itemData]);
    }

    async _onItemDelete(event, target) {
        event.preventDefault();

        if (!this.actor.isOwner) return;

        let element = target;
        let itemId = element.closest(".sheet-table-data").dataset.itemId;
        let item = this.actor.items.get(itemId);
        return await this._onDeleteItem(item, itemId);
    }

    _onFocusAttribute(event) {
        // Edit base
        const element = event.currentTarget;
        const propertyBase = element.dataset.property + ".base";
        const valueBase = foundry.utils.getProperty(this.actor, propertyBase);
        element.value = valueBase;
    }

    _onBlurAttribute(event) {
        // Show value
        const element = event.currentTarget;
        const propertyValue = element.dataset.property + ".value";
        element.value = foundry.utils.getProperty(this.actor, propertyValue);
    }

    async _onEditAttribute(event) {

        const element = event.currentTarget;
        const newValue = element.dataset.dtype == "Number" ? Number(element.value) : element.value;

        event.preventDefault();
        event.currentTarget.blur();

        // get the property
        const propertyBase = element.dataset.property + ".base";
        const fieldName = propertyBase.substring(String("system.").length);

        // validate the value
        const field = this.actor.system.schema.getField(fieldName);
        const cleanValue = field.clean(newValue);
        const failure = field.validate(cleanValue);

        if (failure) {
            DoD_Utility.WARNING(failure.message);
            return;
        }

        // set new value
        await this.actor.update({ [propertyBase]: cleanValue });
    }

    _onFocusResource(event) {
        // Edit base
        const property = event.currentTarget.dataset.property;
        const propertyBase = property + ".base";
        const valueBase = foundry.utils.getProperty(this.actor, propertyBase);
        event.currentTarget.value = valueBase;
    }

    _onBlurResource(event) {
        // Show value
        const property = event.currentTarget.dataset.property;
        const propertyMax = property + ".max";
        event.currentTarget.value = foundry.utils.getProperty(this.actor, propertyMax);
    }

    _onEditResource(event) {

        const inputValue = event.currentTarget.value;

        if (isNaN(inputValue)) {
            return;
        }

        event.preventDefault();
        event.currentTarget.blur();

        const property = event.currentTarget.dataset.property;
        const propertyBase = property + ".base";
        const propertyValue = property + ".value";

        const currentBase = foundry.utils.getProperty(this.actor, propertyBase);
        const currentValue = foundry.utils.getProperty(this.actor, propertyValue);
        const currentDelta = Math.max(0, currentBase - currentValue);

        const newBase = Math.max(0, Math.floor(inputValue));
        const newValue = Math.max(0, newBase - currentDelta);

        return this.actor.update({
            [propertyBase]: newBase,
            [propertyValue]: newValue
        });
    }

    _onEditCurrentHp(event) {
        event.preventDefault();
        event.currentTarget.blur();

        const newValue = DoD_Utility.clamp(event.currentTarget.value, 0, this.actor.system.hitPoints.max);

        event.currentTarget.value = newValue;
        return this.actor.update({
            ["system.hitPoints.value"]: newValue
        });
    }

    _onEditWp(event) {
        event.preventDefault();
        event.currentTarget.blur();

        const newMax = Math.max(0, Math.floor(event.currentTarget.value));
        const currentDamage = Math.max(0, this.actor.system.willPoints.max - this.actor.system.willPoints.value);
        const newValue = Math.max(0, newMax - currentDamage);

        return this.actor.update({
            ["system.willPoints.max"]: newMax,
            ["system.willPoints.value"]: newValue
        });
    }

    _onEditCurrentWp(event) {
        event.preventDefault();
        event.currentTarget.blur();

        const newValue = DoD_Utility.clamp(event.currentTarget.value, 0, this.actor.system.willPoints.max);

        return this.actor.update({
            ["system.willPoints.value"]: newValue
        });
    }

    _onHitPointClick(event, _target) {
        event.preventDefault();

        if(!this.actor.isOwner) return;

        let hp = this.actor.system.hitPoints;
        if (event.type === "click") { // left click
            if (hp.value > 0) {
                return this.actor.update({ ["system.hitPoints.value"]: hp.value - 1 });
            }
        } else { // right click
            if (hp.value < hp.max) {
                return this.actor.update({ ["system.hitPoints.value"]: hp.value + 1 });
            }
        }
    }

    _onWillPointClick(event, _target) {
        event.preventDefault();

        if(!this.actor.isOwner) return;

        let wp = this.actor.system.willPoints;
        if (event.type === "click") { // left click
            if (wp.value > 0) {
                return this.actor.update({ ["system.willPoints.value"]: wp.value - 1 });
            }
        } else { // right click
            if (wp.value < wp.max) {
                return this.actor.update({ ["system.willPoints.value"]: wp.value + 1 });
            }
        }
    }

    async _onInlineEdit(event) {
        event.preventDefault();
        let element = event.currentTarget;
        let itemId = element.closest(".sheet-table-data").dataset.itemId;
        let item = this.actor.items.get(itemId);
        let field = element.dataset.field;

        event.currentTarget.blur();

        if (element.type === "checkbox") {

            // Handle wearing/un-wearing armor, helmet and weapons
            if (field === "system.worn" && ["weapon", "armor", "helmet"].includes(item.type)) {
                if (element.checked) {
                    if (item.type === "weapon" && !item.hasWeaponFeature("unarmed")) {
                        if (!this.actor.canEquipWeapon()) {
                            element.checked = false;
                            DoD_Utility.WARNING("DoD.WARNING.maxWeaponsEquipped");
                            return;
                        }
                    } else if (item.type === "armor" && this.actor.system.equippedArmor) {
                        await this.actor.system.equippedArmor.update({
                            ["system.worn"]: false,
                        });
                    } else if (item.type === "helmet" && this.actor.system.equippedHelmet) {
                        await this.actor.system.equippedHelmet.update({
                            ["system.worn"]: false,
                        });
                    }
                    // If item is a weapon, armor or helmet and quantity > 1, split stack
                    if (item.system.quantity > 1) {
                        const itemData = item.toObject();
                        itemData.system.quantity = 1;
                        itemData.system.worn = true;
                        element.checked = false;
                        await this.actor.createEmbeddedDocuments("Item", [itemData]);
                        await item.update({ ["system.quantity"]: item.system.quantity - 1 });
                    }
                } else {
                    // Handle un-wearing armor, helmet and weapons
                    // Update item first so that stack can be found
                    await item.update({
                        ["system.worn"]: false,
                    });
                    const stack = this.actor.findStackableItem(item);
                    if (stack) {
                        // Item already exists in inventory, increase quantity and delete the original item
                        const itemQuantity = item.system.quantity + stack.system.quantity;
                        await this.actor.deleteEmbeddedDocuments("Item", [item.id]);
                        return await stack.update({ ["system.quantity"]: itemQuantity });
                    }
                }
            }

            // Handle equipping & unequipping weapons
            if (field === "system.mainHand" || field === "system.offHand") {
                const twoHanded = item.system.grip.value === "grip2h";
                if (element.checked) {
                    // Un-equip weapons in same hand or both hands if equipping 2-handed weapon
                    for (let actorItem of this.actor.items) {
                        if (actorItem.type === "weapon") {
                            if (actorItem.uuid !== item.uuid) {
                                // Equipping a different weapon
                                // Un-eqiup weapon in same hand or if any of the weapons is two-handed
                                if (twoHanded || actorItem.system.grip.value === "grip2h") {
                                    actorItem.update({ ["system.mainHand"]: false, ["system.offHand"]: false });
                                } else {
                                    actorItem.update({ [field]: false });
                                }
                            }
                        }
                    }
                }
                // Equip/Unequip 2-handed weapon
                if (twoHanded) {
                    return item.update({ ["system.mainHand"]: element.checked, "system.offHand": element.checked });
                }
            }

            // Handle enable/disable effect
            if (field === "effect.disabled") {
                const effectUuid = element.closest(".sheet-table-data").dataset.effectUuid;
                const effects = Array.from(this.actor.allApplicableEffects());
                let effect = effects.find((e) => e.uuid === effectUuid);
                return await effect.update({ ["disabled"]: element.checked });
            }
            return await item.update({ [field]: element.checked });
        }

        let result = await item.update({ [field]: Number(element.value) });

        // Skill values may reset to their base chance.
        let value = foundry.utils.getProperty(item, field);
        element.value = value;
        return result;
    }

    async _onSkillRoll(event, target) {
        event.preventDefault();

        if (!this.actor.isObserver) return;

        let itemId = target.closest(".sheet-table-data").dataset.itemId;
        let item = this.actor.items.get(itemId);

        if (event.type === "click" && this.isEditable) { // left click - skill roll
            let test = null;
            let options = {};
            if (event.shiftKey || event.ctrlKey) {
                options = {
                    noBanesBoons: event.shiftKey,
                    defaultBanesBoons: event.ctrlKey
                };
            }
            if (game.user.targets.size > 0) {
                options.targets = Array.from(game.user.targets);
            }
            if (item.type === "skill") {
                test = new DoDSkillTest(this.actor, item, options);
            } else if (item.isSpellType) {
                // Monsters use magic school if available, auto success otherwise.
                if (this.actor.type === "monster" && !this.actor.findMagicSkill(item.system.school)) {
                    options.autoSuccess = true;
                }
                // Magic tricks always succeed
                if (item.system.rank === 0) {
                    options.autoSuccess = true;
                    options.title = game.i18n.localize("DoD.ui.dialog.castMagicTrickTitle");
                    options.label = options.title;
                    options.content = game.i18n.format("DoD.ui.dialog.castMagicTrickContent", { spell: item.name });
                }
                test = new DoDSpellTest(this.actor, item, options);
            } else if (item.type === "weapon") {
                test = new DoDWeaponTest(this.actor, item, options);
            }
            if (test) {
                await test.roll();
            }
        } else { // right click - edit item
            item.sheet.render(true);
        }
    }

    async _onUseAbility(event, target) {
        event.preventDefault();

        if (!this.actor.isObserver) return;

        const itemId = target.closest(".sheet-table-data").dataset.itemId;
        const item = this.actor.items.get(itemId);

        if (event.type === "click" && this.isEditable) { // left click - use item
            if (item.type === "ability") {
                this.actor.useAbility(item);
            }
        } else { // right click - edit item
            item.sheet.render(true);
        }
    }

    async _onUseEnchantment(event, target) {
        event.preventDefault();

        if (!this.actor.isObserver) return;

        const dataSet = target.closest(".sheet-table-data").dataset;
        const itemUuid = dataSet.itemUuid;
        const enchantmentIndex = dataSet.enchantmentIndex;
        const item = await fromUuid(itemUuid);
        const enchantment = item.system.enchantments.spells[enchantmentIndex];

        if (event.type === "click" && this.isEditable) { // left click - use item
            
            // User may cancel if the weapon is broken
            if (item.type === "weapon" && item.system.broken) {
                const confirmAction = await foundry.applications.api.DialogV2.confirm({
                    window:  { title: game.i18n.localize("DoD.ui.dialog.brokenWeaponTitle") },
                    content: game.i18n.localize("DoD.ui.dialog.brokenWeaponContent"),
                    yes: { label: game.i18n.localize("DoD.ui.dialog.performAction") },
                    no:  { label: game.i18n.localize("DoD.ui.dialog.cancelAction") }
                });            
                if (!confirmAction) return;
            }

            const spell = await fromUuid(enchantment.uuid);
            if (spell) {
                const options = {
                   autoSuccess: true,
                   noWpCost: enchantment.free,
                   powerLevel: enchantment.powerLevel,
                   wpSource: item,
                };
                await new DoDSpellTest(this.actor, spell, options).roll();
            }
        } else { // right click - edit item
            item.sheet.render(true, { tab: "enchantments" });
        }
    }

    async _onDamageRoll(event, target) {
        event.preventDefault();
        const DoD = CONFIG.DoD;

        if (!this.actor.isObserver) return;

        const itemId = target.closest(".sheet-table-data").dataset.itemId;
        const weapon = this.actor.items.get(itemId);

        if (event.type === "click" && this.isEditable) { // left click - roll damage

            const weaponDamage = weapon.system.damage;
            const skill = this.actor.findSkill(weapon.system.skill.name);
            const attribute = skill?.system.attribute;
            const damageBonus = this.actor.getDamageBonus(attribute);
            const damage = damageBonus ? weaponDamage + "+" + damageBonus : weaponDamage;
            let damageType = DoD.damageTypes.none;

            if (DoDOptionalRuleSettings.damageTypes) {
                if (weapon.hasWeaponFeature("bludgeoning")) {
                    damageType = DoD.damageTypes.bludgeoning;
                } else if (weapon.hasWeaponFeature("slashing")) {
                    damageType = DoD.damageTypes.slashing;
                } else if (weapon.hasWeaponFeature("piercing")) {
                    damageType = DoD.damageTypes.piercing;
                }
            }

            const penetrating = weapon.hasWeaponFeature("penetrating3") ? 3
                : weapon.hasWeaponFeature("penetrating2") ? 2
                : weapon.hasWeaponFeature("penetrating1") ? 1
                : 0;

            const damageData = {
                actor: this.actor,
                weapon: weapon,
                damage: damage,
                damageType: damageType,
                penetrating: penetrating
            };

            const targets = Array.from(game.user.targets)
            if (targets.length > 0) {
                for (const target of targets) {
                    damageData.target = target.actor;
                    await DoDChat.inflictDamageMessage(damageData);
                }
            } else {
                await DoDChat.inflictDamageMessage(damageData);
            }
        } else { // right click - edit item
            weapon.sheet.render(true);
        }
    }

    async _onEffectEdit(event, target) {
        event.preventDefault();
        const element = target;
        const effectUuid = element.closest(".sheet-table-data").dataset.effectUuid;
        const effect = Array.from(this.actor.allApplicableEffects()).find(e => e.uuid === effectUuid);

        effect?.sheet.render(true);
    }

    async _onEffectDelete(event) {
        event.preventDefault();
        let element = event.currentTarget;
        let effectUuid = element.closest(".sheet-table-data").dataset.effectUuid;
        let effect = await fromUuid(effectUuid);

        const ok = await this._itemDeleteDialog(effect);
        if (!ok) {
            return;
        }
        return effect.delete();
    }

    async _onHealingTimeRoll(event, target) {
        event.preventDefault();

        if (!this.actor.isObserver) return;

        const itemId = target.closest(".sheet-table-data").dataset.itemId;
        const injury = this.actor.items.get(itemId);
        const healingTime = injury.system.healingTime;

        if (!this.isEditable) { // read-only sheet - open item
            injury.sheet.render(true);
            return;
        }

        if (event.type === "click") { // left click
            if (isNaN(healingTime)) {
                // Roll healing time
                try {
                    const roll = await new Roll(healingTime).roll({});
                    const flavor = game.i18n.format("DoD.injury.healingTimeRollFlavor", {
                        injury: injury.name,
                        days: roll.total
                    });
                    await roll.toMessage({
                        user: game.user.id,
                        speaker: ChatMessage.getSpeaker({ actor: this.actor }),
                        flavor,
                    });
                    await injury.update({ "system.healingTime": roll.total });
                } catch {
                    console.log("invalid formula");
                }
            } else {
                // reduce healing time
                return await injury.reduceHealingTime({ silent: true });
            }
        } else { // right click
            if (!isNaN(healingTime)) {
                // increase healing time
                return await injury.increaseHealingTime({ silent: true });
            }
        }
    }

    _prepareAbility(ability, context) {
        if (ability.system.abilityType === 'kin') {
            context.kinAbilities.push(ability);
        } else if (ability.system.abilityType === 'profession') {
            context.professionAbilities.push(ability);
        } else {
            context.heroicAbilities.push(ability);
        }
    }

    _prepareSpell(spell, context) {
        if (spell.system.rank > 0) {
            context.spells.push(spell);
        } else {
            context.tricks.push(spell);
        }

        if (!context.schools[spell.system.school]) {
            context.schools[spell.system.school] = [];
        }
        context.schools[spell.system.school].push(spell);
    }

    _prepareWeapon(weapon, context) {
        if (weapon.system.worn) {
            context.equippedWeapons.push(weapon);
        } else {
            this._prepareItem(weapon, context);
        }
    }

    _prepareArmor(armor, context) {
        if (!armor.system.worn) {
            this._prepareItem(armor, context);
        }
    }

    _prepareHelmet(helmet, context) {
        if (!helmet.system.worn) {
            this._prepareItem(helmet, context);
        }
    }

    // overridden by DoDCharacterSheet to populate storage
    _prepareItem(item, context) {
        context.inventory.push(item);
    }

    _prepareInjury(injury, context) {
        let tooltip = DoD_Utility.removeEnrichment(injury.system.itemDescription);
        injury.system.tooltip = DoD_Utility.removeHtml(tooltip);
        if (isNaN(injury.system.healingTime)) {
            injury.system.healingTimeTooltip = game.i18n.localize("DoD.injury.rollHealingTime");
        } else {
            injury.system.healingTimeTooltip = game.i18n.localize("DoD.injury.clickHealingTime");
        }
        context.injuries.push(injury);
    }

    _prepareItemContext(item, context) {
        switch (item.type) {
            case 'ability':
                this._prepareAbility(item, context);
                break;
            case 'armor':
                this._prepareArmor(item, context);
                break;
            case 'helmet':
                this._prepareHelmet(item, context);
                break;
            case 'injury':
                this._prepareInjury(item, context);
                break;
            case 'item':
            case 'material':
                this._prepareItem(item, context);
                break;
            case 'spell':
            case 'recipe':
                this._prepareSpell(item, context);
                break;
            case 'weapon':
                this._prepareWeapon(item, context);
                break;
            case 'kin':
            case 'profession':
            case 'skill':
                break;
            default:
                DoD_Utility.WARNING(`DoDActorBaseSheet._prepareItemContext: Unknown item type ${item.type}`);
        }
        if (item.system.enchantments?.spells?.length > 0) {
            this._prepareEnchantmentsContext(item, context);
        }
    }

    static _buildSpellSortKeys(priority) {
        const keys = {
            rank: { active: false, icon: "" },
            school: { active: false, icon: "" },
            name: { active: false, icon: "" }
        };
        for (const p of priority) {
            if (p.key in keys) {
                keys[p.key] = { active: true, icon: (p.direction ?? "asc") === "asc" ? "▲" : "▼" };
            }
        }
        return keys;
    }

    _prepareItems(context) {

        context.heroicAbilities = [];
        context.kinAbilities = [];
        context.professionAbilities = [];
        context.spells = [];
        context.tricks = [];
        context.schools = {};
        context.inventory = [];
        context.storage = [];
        context.equippedWeapons = [];
        context.injuries = [];
        context.enchantments = [];

        context.equippedArmor = this.actor.system.equippedArmor;
        context.equippedHelmet = this.actor.system.equippedHelmet;

        for (let item of this.actor.items.contents) {
            this._prepareItemContext(item, context);
        }

        // Kin and Profession
        context.kin = this.actor.system.kin;
        context.kinName = context.kin?.name;
        context.profession = this.actor.system.profession;
        context.professionName = context.profession?.name;

        // Skills
        context.coreSkills = this.actor.system.coreSkills?.sort(DoD_Utility.nameSorter);
        context.magicSkills = this.actor.system.magicSkills?.sort(DoD_Utility.nameSorter);
        context.secondarySkills = this.actor.system.secondarySkills?.sort(DoD_Utility.nameSorter);
        context.weaponSkills = this.actor.system.weaponSkills?.sort(DoD_Utility.nameSorter);
        context.trainedSkills = this.actor.system.trainedSkills?.sort(DoD_Utility.nameSorter).filter(s => s.system.hideTrained === false);

        // Abilities
        context.heroicAbilities = context.heroicAbilities.sort(DoD_Utility.nameSorter);
        context.kinAbilities = context.kinAbilities.sort(DoD_Utility.nameSorter);
        context.professionAbilities = context.professionAbilities.sort(DoD_Utility.nameSorter);
        context.abilities = context.heroicAbilities.concat(context.kinAbilities, context.professionAbilities).sort(DoD_Utility.nameSorter);

        // Format abilities - merge duplicates
        let formattedAbilities = [];
        for (let i = 0, j; i < context.abilities.length; i = j) {
            let count = 1;
            // count number of abilities with same name and skip duplicates
            for (j = i + 1; j < context.abilities.length; j++) {
                if (context.abilities[i].name === context.abilities[j].name) {
                    count++;
                } else {
                    break;
                }
            }
            // Push first unique ability. Add ability count in parenthesis (if multiple)
            formattedAbilities.push({
                id: context.abilities[i].id,
                name: count === 1 ? context.abilities[i].name : context.abilities[i].name + " (" + count + ")"
            });
        }
        context.abilities = formattedAbilities;

        // Spells
        const spellSortPriority = this.actor.getFlag("dragonbane", "spellSortPriority") ?? [];
        context.spells = getSortedSpells(this.actor, spellSortPriority);
        context.hasSpells = context.spells.length > 0;
        context.memorizedSpells = context.spells.filter(s => s.system.memorized);
        context.spellSortKeys = DoDActorBaseSheet._buildSpellSortKeys(spellSortPriority);

        // Tricks
        context.tricks = context.tricks?.sort(DoD_Utility.nameSorter);
        context.hasTricks = context.tricks.length > 0;
        context.hasSpellsOrTricks = context.hasSpells || context.hasTricks;

        // Inventory
        context.inventory = context.inventory?.sort(DoD_Utility.itemSorter);
        context.storage = context.storage?.sort(DoD_Utility.itemSorter);

        // Weapons and Armor
        context.equippedWeapons = context.equippedWeapons?.sort(DoD_Utility.itemSorter);
        context.canEquipWeapon = context.equippedWeapons ? context.equippedWeapons.filter(w => !w.hasWeaponFeature("unarmed")).length < 3 : true;
        context.hasArmor = context.equippedArmor || context.equippedHelmet;

        // Injuries
        context.injuries = context.injuries?.sort(DoD_Utility.itemSorter);

        // Flags
        context.canEquipItems = DoDActorSettings.canEquipItems;
    }

    _prepareEncumbrance(context) {
        // Maximum 2 decimals
        context.encumbrance = Math.round(100 * this.actor.system.encumbrance.value) / 100;

        if (this.actor.system.maxEncumbrance !== undefined) {
            context.overEncumbered = context.encumbrance > this.actor.system.maxEncumbrance.value;
        }
    }

    _prepareEffects(context) {
        // Don't show conditions as effects
        context.effects = Array.from(this.actor.allApplicableEffects()).filter((effect) => !effect.isCondition);
    }

    _prepareEnchantmentsContext(item, context) {
        if (item.system.enchantments?.applyOnlyWhenEquipped && !item.system.worn) return;

        const name = item.name;
        for (let i = 0; i < item.system.enchantments.spells.length; i++) {
            const enchantment = item.system.enchantments.spells[i];
            if (enchantment.castable) {
                const spell = fromUuidSync(enchantment.uuid);
                if(!spell) continue;
                const enchantmentData = {
                    name: spell.name + " (" + name + ")",
                    itemUuid: item.uuid,
                    enchantmentIndex: i,
                }
                context.enchantments.push(enchantmentData);
            }
        }
    }
}
