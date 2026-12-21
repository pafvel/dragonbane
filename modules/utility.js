import DoDActorSettings from "./apps/actor-settings.js";
import DoDCoreSettings from "./apps/core-settings.js";
import DoDSkillTest from "./tests/skill-test.js";
import { DoD } from "./config.js";

// Matches a dice formula: one or more die/number terms joined by + or -
// e.g. D6, 2D6, 2D6+2, D10+D6+2
export const DICE_FORMULA = String.raw`(?:(?:\d+)?[dD]\d+|\d+)(?:[+\-](?:(?:\d+)?[dD]\d+|\d+))*`;

export default class DoD_Utility {

    static clamp(value, min, max) {
        if(value < min) {
            return min;
        } else if (value > max) {
            return max;
        } else {
            return value;
        }
    };

    static nameSorter(a, b) {
        return a.name.localeCompare(b.name, game.i18n.lang, { sensitivity: "accent" });
    }

    static itemSorter(a, b) {
        return a.sort - b.sort;
    }

    static calculateBaseChance(attribute) {
        if (attribute <=0) return 0;
        if (attribute <=5) return 3;
        if (attribute <= 8) return 4;
        if (attribute <= 12) return 5;
        if (attribute <= 15) return 6;
        return 7;
    }

    static calculateDamageBonus(attribute) {
        const dice = Object.keys(DoD.dice);
        if (attribute <=12) {
            return dice[0]; // none
        } else if (attribute <=16) {
            return dice[1]; // d4
        } else {
            return dice[2]; // d6
        }
    }

    static calculateMovementModifier(attribute) {
        if (attribute <=6) return -4;
        if (attribute <=9) return -2;
        if (attribute <= 12) return 0;
        if (attribute <= 15) return 2;
        return 4;
    }

    static getConditionByAttributeName(actor, attributeName) {
        return actor.system.conditions[attributeName];
    }

    static async getBaseSkills() {
        if (!DoDActorSettings.useWorldSkills) {
            // Get skills from core module compendium
            const compendiumName = game.settings.get("dragonbane", "coreModuleCompendium");
            const pack = game.packs.get(compendiumName + "." + compendiumName);
            if (pack) {
                let skills = [];
                for (let content of pack.index.contents) {
                    const adventure = await pack.getDocument(content._id);
                    skills = skills.concat(Array.from(adventure.items.filter(i => i.type === "skill" && (i.system.skillType === "core" || i.system.skillType === "weapon"))));
                }
                skills = Array.from(skills);
                if (skills.length > 0) {
                    return skills.map(skill => skill.toObject());
                } else {
                    DoD_Utility.WARNING("DoD.WARNING.noSkillsInCompendium");
                }
            }
        }

        // If no compendium, look for skills in the active game
        let skills = game.items.filter(i => i.type === "skill" && (i.system.skillType === "core" || i.system.skillType === "weapon"));
        return skills.map(skill => skill.toObject());
    }

    static findAbility(abilityName) { return this.findItem(abilityName, "ability"); }
    static findKin(kinName) { return this.findItem(kinName, "kin"); }
    static findSkill(skillName) { return this.findItem(skillName, "skill"); }
    static findProfession(profName) { return this.findItem(profName, "profession"); }

    static async findMonster(monsterUUID) {
        return this.getActorFromUUID(monsterUUID);
    }

    static async findTable(name, options) {
        if (!name) return null;
        let table = game.tables.find(i => i.name.toLowerCase() === name.toLowerCase())
            || await fromUuid(name).catch(() => null);
        if (!table) {
            if (!options?.noWarnings){
                console.log(game.i18n.format("DoD.WARNING.tableNotFound", {id: name}));
                //DoD_Utility.WARNING("DoD.WARNING.tableNotFound", {id: name});
            }
            return null;
        }
        if (!(table instanceof RollTable)) {
            if (!options?.noWarning){
                console.log(game.i18n.format("DoD.WARNING.typeMismatch", {id: name}));
                //DoD_Utility.WARNING("DoD.WARNING.typeMismatch", {id: name});
            }
            return null;
        }
        return table;
    }

    static async findSystemTable(settingName, tableName) {
        const tableId = DoDCoreSettings[settingName];
        let table = await DoD_Utility.findTable(tableId, {noWarnings: true});
        if (!table) {
            table = await DoD_Utility.findTable("RollTable." + tableId, {noWarnings: true});
        }
        if (!table && tableName) {
            table = await DoD_Utility.findTable(tableName, {noWarnings: true});
        }
        return table;
    }

    static async findItem(itemName, itemType) {
        const name = itemName.toLowerCase();
        const worldItem = game.items.find(i => i.type === itemType && i.name.toLowerCase() === name);
        if (worldItem) return worldItem.clone();
        for (const pack of game.packs) {
            if (pack.documentName !== "Item") continue;
            const entry = pack.index.find(i => i.type === itemType && i.name.toLowerCase() === name);
            if (entry) {
                const doc = await pack.getDocument(entry._id);
                return doc?.clone() ?? null;
            }
        }
        return null;
    }

    static getActorFromUUIDSync(uuid, options = {noWarnings: false}) {
        let doc = null;
        try {
            doc = fromUuidSync(uuid);
        } catch (err) {
            if(!options.noWarnings) {
                DoD_Utility.WARNING(err.message);
            }
        }
        let actor = doc?.actor ?? doc;
        if (!actor || actor.isOrphaned) {
            if(!options.noWarnings) {
                DoD_Utility.WARNING("DoD.WARNING.actorNotFound", {id: uuid});
            }
            return null;
        }
        return actor;
    }

    static async getActorFromUUID(uuid, options = {noWarnings: false}) {
        let doc = null;
        try {
            doc = await fromUuid(uuid);
        } catch (err) {
            if(!options.noWarnings) {
                DoD_Utility.WARNING(err.message);
            }
        }
        let actor = doc?.actor ?? doc;
        if (!actor) {
            if(!options.noWarnings) {
                DoD_Utility.WARNING("DoD.WARNING.actorNotFound", {id: uuid});
            }
            return null;
        }
        return actor;
    }

    static isGeneralMagicSchool(schoolName) {
        const generalSchoolSetting = game.settings.get("dragonbane", "generalMagicSchoolName");
        if (schoolName === "DoD.spell.general"
            || schoolName === generalSchoolSetting
            || schoolName === game.i18n.localize("DoD.spell.general")) {
            return true;
        }
        // Version 2.2 of the English core module (dragonbane-coreset) incorrectly registers "Allmän" as general school name,
        // while its spells use "General". Accept "General" in that case so it works in all languages.
        return schoolName === "General"
            && generalSchoolSetting === "Allmän"
            && game.settings.get("dragonbane", "coreModuleCompendium") === "dragonbane-coreset";
    }

    static splitAndTrimString(str) {
        let result = str?.split(',');
        for (let i = 0; i < result.length; i++) {
            result[i] = result[i].replace(/^\s+|\s+$/gm,'');
        }
        return result;
    }

    static async handleTableRoll(event) {
        const el = event.target.classList.contains("table-roll") ? event.target : event.target.closest(".table-roll");
        const tableId = el?.dataset.tableId;
        const tableName = el?.dataset.tableName;
        const table = (tableId ? await fromUuid(tableId) : null) || await this.findTable(tableName);
        if (table) {
            if (event.type === "click") { // left click
                if (table.isOwner) {
                    await table.draw();
                } else {
                    // Only owners can mark results as drawn
                    const { roll, results } = await table.roll();
                    if (results.length > 0) {
                        await table.toMessage(results, { roll });
                    }
                }
            } else { // right click
                table.sheet.render(true);
            }
        }
        event.preventDefault();
        event.stopPropagation();
    }

    static getTableResultName(result, table) {
        if (!result.name) return null;
        const prefix = table.name + " - ";
        return result.name.startsWith(prefix) ? result.name.substring(prefix.length) : result.name;
    }

    static hasEmbeddedResultName(description) {
        return /<(b|strong)>(.*?)<\/\1>/.test(description);
    }

    static getEmbeddedResultName(description) {
        const match = description.match(/<(b|strong)>(.*?)<\/\1>([\s\S]*)/);
        if (!match) return null;

        const name = match[2].trim();
        let desc = match[3].trim();

        desc = desc.replace(/<\/p>\s*$/i, '').trim(); // Strip a trailing closing </p>

        return { name, description: desc };
    }

    static async expandTableResult(tableResult)
    {
        // Recursive roll if the result is a table
        if (tableResult && tableResult.type === CONST.TABLE_RESULT_TYPES.DOCUMENT) {
            if ( this.getTableResultType(tableResult) === "RollTable" ) {
                const tableId = foundry.utils.parseUuid(tableResult.documentUuid).id;
                const innerTable = game.tables.get(tableId) ?? await fromUuid(tableResult.documentUuid);
                if (innerTable) {
                    const innerRoll = await innerTable.roll();
                    return innerRoll.results;
                }
            }
        }
        return [tableResult];
    }

    static async monsterAttackTable(actor, table)
    {
        if (!actor) {
            return;
        }

        if (!table) {
            table = actor.system.attackTable ? await fromUuid(actor.system.attackTable) : null;
            if (!table) {
                DoD_Utility.WARNING("DoD.WARNING.missingMonsterAttackTable");
                return;
            }
        }

        let attacks = [];
        for (let tableResult of table.results) {
            attacks.push({result: tableResult, skip: tableResult.uuid === actor.system.previousMonsterAttack});
        }

        return table.sheet.render(true);
    }

    static async monsterAttack(actor, table, tableResult = null) {

        if (!actor) {
            return;
        }

        if (!table) {
            table = actor.system.attackTable ? await fromUuid(actor.system.attackTable) : null;
            if (!table) {
                DoD_Utility.WARNING("DoD.WARNING.missingMonsterAttackTable");
                return;
            }
        }

        const draw = await actor.drawMonsterAttack(table, tableResult);
        const results = draw.results;
        const roll = draw.roll;

        if (results.length === 0) {
            return;
        }

        // Construct chat data
        const flavorKey = "DoD.ui.character-sheet.monsterAttackFlavor";
        let messageData = {
            flavor: game.i18n.format(flavorKey, {actor: actor.name, table: table.name}),
            user: game.user.id,
            speaker: ChatMessage.getSpeaker({token: this.token}),
            sound: CONFIG.sounds.dice,
            flags: {"core.RollTable": table.id}
        };

        // Copy results to avoid modifying table
        let messageResults = [];
        for (let result of results) {
            const r = result.toObject(false);
            const chatText = await result.description;

            r.description = result.parent.id !== table.id ? result.parent.description + "<p>" + chatText + "</p>" : chatText;;
            r.icon = result.icon;
            messageResults.push(r);
        }
        // Enrich HTML with knowledge of actor
        for (let r of messageResults) {
            // Split attack name and description
            if (!r.name) {
                const embedded = this.getEmbeddedResultName(r.description);
                if (embedded) {
                    r.name = embedded.name;
                    r.description = embedded.description;
                }
            }
            r.details = "<strong class=\"name\">" + r.name + "</strong>"
                + "<div class=\"description\">" 
                + await CONFIG.DoD.TextEditor.enrichHTML(r.description, {actor: actor, async: true}) 
                + "</div>";
        }

        // Render the chat card which combines the dice roll with the drawn results
        messageData.content = await DoD_Utility.renderTemplate(CONFIG.RollTable.resultTemplate, {
            description: await CONFIG.DoD.TextEditor.enrichHTML(table.description, {documents: true, async: true}),
            results: messageResults,
            rollHTML: table.displayRoll && roll ? await roll.render() : null,
            table: table
        });
  
        // Create the chat message
        ChatMessage.applyMode(messageData, game.settings.get("core", "messageMode"));
        return ChatMessage.create(messageData);
    }

    static async monsterDefend(actor) {
        if (!actor) {
            return;
        }
        const skill = {
            name: game.i18n.localize("DoD.ui.character-sheet.monsterDefendSkillFlavor"),
            system: {value: 15}
        }
        const test = new DoDSkillTest(actor, skill, {skipDialog: true});
        await test.roll();
    }

     static async drawTreasureCards(number) {
        const table = await DoD_Utility.findSystemTable("treasureTable");
        const count = table ? DoD_Utility.clamp(number, 1, table.results.size) : 0;

        if (!table || count === 0) {
            DoD_Utility.WARNING(game.i18n.localize("DoD.WARNING.noTreasureTable"));
            return;
        }

        const results = [];
        const rolls = [];

        // Draw one at a time, using roll() to avoid modifying the table
        let reRolls = 100; // re-roll duplicates up to this many times
        while (results.length < count) {
            const draw = await table.roll();
            if (draw.results.length === 0) return; // Foundry has already shown a warning
            // add results if they are unique or we have run out of re-rolls
            if (results.findIndex(r => r.id === draw.results[0].id) === -1 || reRolls === 0) {
                rolls.push(draw.roll);
                results.push(draw.results[0]);
            } else {
                --reRolls;
            }
        }

        // Construct a Roll object using the constructed pool
        const pool = foundry.dice.terms.PoolTerm.fromRolls(rolls);
        const roll = Roll.defaultImplementation.fromTerms([pool]);

        // Display results
        await table.toMessage(results, {roll: roll});
    }

    static getViewDamagePermission() {
        const permissionValue = game.settings.get("dragonbane", "viewDamagePermission");
        function getKeyByValue(object, value) {
            return Object.keys(object).find(key =>
                object[key] === value);
        }
        return getKeyByValue(CONST.DOCUMENT_OWNERSHIP_LEVELS, permissionValue);
    }

    static removeEnrichment(text) {
        return text.replace(/@(.+?)\[(.+?)\]{(.+?)}/gm, "$3");
    }
    static removeHtml(html) {
        return html.replace(/(<([^>]+)>)/gi, "");
    }
    static INFO(msg, params) {
        if (!params) {
            return ui.notifications.info(game.i18n.localize(msg));
        } else {
            return ui.notifications.info(game.i18n.format(msg, params));
        }
    }

    static WARNING(msg, params) {
        if (!params) {
            return ui.notifications.warn(game.i18n.localize(msg));
        } else {
            return ui.notifications.warn(game.i18n.format(msg, params));
        }
    }

    static ERROR(msg, params) {
        if (!params) {
            return ui.notifications.error(game.i18n.localize(msg));
        } else {
            return ui.notifications.error(game.i18n.format(msg, params));
        }
    }

    static #listenerCache = new WeakMap(); // WeakMap<HTMLElement, Map<string, Function>>

    static addHtmlEventListener(html, eventNames, selector, eventHandler, { capture = false } = {}) {
        const root = html?.jquery ? html[0] : html; // allow passing jQuery or HTMLElement
        if (!root) return;

        let map = this.#listenerCache.get(root);
        if (!map) {
            map = new Map();
            this.#listenerCache.set(root, map);
        }

        for (const eventName of eventNames.split(/\s+/)) {
            const key = `${eventName}|${selector}|${capture ? 1 : 0}|${eventHandler}`;

            // Already added
            if (map.has(key)) continue;

            const wrappedHandler = (e) => {
                const t = e.target?.closest?.(selector);
                if (t) eventHandler.call(t, e);
            };

            root.addEventListener(eventName, wrappedHandler, { capture });
            map.set(key, wrappedHandler);
        }
    }

    static removeHtmlEventListener(html, eventNames, selector, eventHandler, { capture = false } = {}) {
        const root = html?.jquery ? html[0] : html;
        if (!root) return;

        const map = this.#listenerCache.get(root);
        if (!map) return;

        for (const eventName of eventNames.split(/\s+/)) {
            const key = `${eventName}|${selector}|${capture ? 1 : 0}|${eventHandler}`;
            const wrapped = map.get(key);
            if (!wrapped) continue;

            root.removeEventListener(eventName, wrapped, { capture });
            map.delete(key);
        }
    }

    static async renderTemplate(path, data) {
        return foundry.applications.handlebars.renderTemplate(path, data);
    }

    static getTableResultType(result) {
        if (result?.type === "document") {
            return foundry.utils.parseUuid(result.documentUuid).type;
        } else {
            return result?.type;
        }
    }

    static getTableResultId(result) {
        if (result?.type === "document") {
            return foundry.utils.parseUuid(result.documentUuid).id;
        } else {
            return null;
        }
    }

    static getAttributeFromDamageBonus(damageBonus) {
        switch (damageBonus) {
            case "d4":
                return 14;
            case "d6":
            case "d8":
            case "d10":
            case "d12":
            case "d20":
                return 17;
            default:
                return 10;
        }
    }

    // Calculate separation between tokens by displacing center points to account for token size
    static calculateDistanceBetweenTokens(tokenA, tokenB) {

        // helper function to calculate distance from the token center point 
        // to the center of the grid cell just inside edge of the token
        function tokenDisplacement(token) {
            return {
                x: (token.width - 1) * 0.5 * token.parent.grid.size,
                y: (token.height - 1) * 0.5 * token.parent.grid.size
            }
        }

        // Find center points and displacements
        let centerA = tokenA.getCenterPoint();
        let centerB = tokenB.getCenterPoint();
        const displacementA = tokenDisplacement(tokenA);
        const displacementB = tokenDisplacement(tokenB);

        // Displace target center point towards actor center point
        if (centerA.x < centerB.x) {
            centerB.x -= Math.min(displacementB.x, centerB.x - centerA.x);
        } else if (centerA.x > centerB.x) {
            centerB.x += Math.min(displacementB.x, centerA.x - centerB.x);
        }
        if (centerA.y < centerB.y) {
            centerB.y -= Math.min(displacementB.y, centerB.y - centerA.y);
        } else if (centerA.y > centerB.y) {
            centerB.y += Math.min(displacementB.y, centerA.y - centerB.y);
        }

        // Displace actor center point towards new target center point
        if (centerA.x < centerB.x) {
            centerA.x += Math.min(displacementA.x, centerB.x - centerA.x);
        } else if (centerA.x > centerB.x) {
            centerA.x -= Math.min(displacementA.x, centerA.x - centerB.x);
        }
        if (centerA.y < centerB.y) {
            centerA.y += Math.min(displacementA.y, centerB.y - centerA.y);
        } else if (centerA.y > centerB.y) {
            centerA.y -= Math.min(displacementA.y, centerA.y - centerB.y);
        }

        // Measure distance between adjusted center points
        return  Math.round(canvas.grid.measurePath([centerA, centerB]).distance);
    }        

    static parseDamageString(s) {
        const regex = new RegExp(String.raw`^(-?${DICE_FORMULA})\s*(slashing|piercing|bludgeoning)?$`, "i");
        const match = s?.trim().match(regex);
        if (!match) return {};
        const result = { formula: match[1] };
        if (match[2]) {
            result.damageType =  CONFIG.DoD.damageTypes[match[2].toLowerCase()];
        }
        if (!result.damageType) {
            result.damageType = DoD.damageTypes.none;
        }
        return result;
    }

    static hasDefinition(str, varName = null) {
        const inner = `(?![A-Za-z]+\\.)[^\\]]+`;
        const pattern = varName
            ? new RegExp(`@${varName}\\[${inner}\\]`)
            : new RegExp(`@\\w+\\[${inner}\\]`);
        return pattern.test(str);
    }

    static async resolveDefinitions(str, knownVars = {}) {
        const definePattern = /@(\w+)\[((?![A-Za-z]+\.)[^\]]+)\]/g;
        let match;
        const resolved = { varName: null, value: null };

        while ((match = definePattern.exec(str)) !== null) {
            const [, varName, expression] = match;

            const resolvedExpr = expression.replace(/@(\w+)/g, (_, key) => {
                if (knownVars[key] === undefined) throw new Error(`Unknown variable: @${key}`);
                return knownVars[key];
            });

            const roll = await new Roll(resolvedExpr).evaluate();
            resolved.varName = varName;
            resolved.value = roll.total;
        }

        const resolvedStr = str.replace(/@(\w+)\[((?![A-Za-z]+\.)[^\]]+)\]/g, () => resolved.value);
        return { resolvedStr, resolved };
    }

    static async resolveInlineVars(str, resolved) {
        const substituted = str.replace(/@(\w+)/g, (_, key) => {
            if (key !== resolved.varName) throw new Error(`Unknown variable: @${key}`);
            return resolved.value;
        });

        const mathPattern = /(\d[\d\s\+\-\*\/\.]*\d|\d)/g;
        const parts = [];
        let lastIndex = 0;
        let m;

        while ((m = mathPattern.exec(substituted)) !== null) {
            const candidate = m[1].trim();
            if (/[\+\-\*\/]/.test(candidate)) {
                parts.push(substituted.slice(lastIndex, m.index));
                const roll = await new Roll(candidate).evaluate();
                parts.push(roll.total);
                lastIndex = m.index + m[0].length;
            }
        }
        parts.push(substituted.slice(lastIndex));
        return parts.join("");
    }

}

export async function renderItemCard(item, context = "chat") {
    const data = await item.system.getCardData(context);
    return foundry.applications.handlebars.renderTemplate(`systems/dragonbane/templates/partials/${context}-item-card.hbs`, data);
}
