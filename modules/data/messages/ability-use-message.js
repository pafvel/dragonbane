import DoDChatMessageBaseData from "./message-base.js";

export default class DoDAbilityUseMessageData extends DoDChatMessageBaseData {
    static TYPE = "abilityUse";

    static defineSchema() {
        const { fields } = foundry.data;
        return this.mergeSchema(super.defineSchema(), {
            actorUuid: new fields.StringField({ required: true, initial: "" }),
            abilityUuid: new fields.StringField({ required: true, initial: "" }),
            powerSourceUuid: new fields.StringField({ required: false, initial: "" }),
            wp: new fields.NumberField({ required: true, initial: 0 }),
            oldWP: new fields.NumberField({ required: false, nullable: true, initial: null }),
            newWP: new fields.NumberField({ required: false, nullable: true, initial: null }),
        });
    }

    toContext() {
        const context = super.toContext();

        // replace uuids with documents
        context.actor = fromUuidSync(this.actorUuid);
        delete context.actorUuid;
        context.ability = fromUuidSync(this.abilityUuid);
        delete context.abilityUuid;
        context.powerSource = this.powerSourceUuid ? fromUuidSync(this.powerSourceUuid) : null;
        delete context.powerSourceUuid;

        return context;
    }

    static prepareSource(context) {
        // replace documents with uuids
        const { actor, ability, powerSource, ...rest } = super.prepareSource(context);
        return { ...rest, actorUuid: actor?.uuid, abilityUuid: ability?.uuid, powerSourceUuid: powerSource?.uuid };
    }

    static fromContext(context) {
        const source = this.prepareSource(context);
        return new this(source);
    }

    async createMessageData() {
        const context = this.toContext();
        const { actor, ability, powerSource, wp, oldWP, newWP } = context;

        let content;
        if (wp > 0) {
            const sourceInfo = powerSource && powerSource.name !== actor.name ? `(${powerSource.name})` : "";
            content = `
                <div>
                    <p class="ability-use" data-ability-id="${ability.id}">${game.i18n.format("DoD.ability.useWithWP", {actor: actor.name, uuid: ability.uuid, wp: wp})}</p>
                </div>
                <div class="damage-details permission-observer" data-actor-id="${actor.uuid}">
                    <i class="fa-solid fa-circle-info"></i>
                    <div class="expandable" style="text-align: left; margin-left: 0.5em">
                        <b>${game.i18n.localize("DoD.ui.character-sheet.wp")}:</b> ${oldWP} <i class="fa-solid fa-arrow-right"></i> ${newWP} ${sourceInfo}<br>
                    </div>
                </div>`;
        } else {
            content = `
                <div>
                    <p class="ability-use" data-ability-id="${ability.id}">${game.i18n.format("DoD.ability.useWithoutWP", {actor: actor.name, uuid: ability.uuid})}</p>
                </div>`;
        }

        return {
            user: game.user.id,
            speaker: ChatMessage.getSpeaker({ actor }),
            content,
            type: this.type,
            system: this.toObject()
        };
    }

    async toMessage() {
        const messageData = await this.createMessageData();
        return ChatMessage.create(messageData);
    }
}

Hooks.once("init", () => {
  DoDAbilityUseMessageData.register();
});
