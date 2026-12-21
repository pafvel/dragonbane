# Change Log

## Version 4.2
- Character sheet
  - Schools of magic now get a base chance when added to the character sheet.
  - Users with Limited ownership now see a reduced character sheet. Characters show name, portrait, kin, profession and appearance. NPCs and monsters show name, portrait and description, just like before.
  - Fix for limited sheets not scrolling properly, and for old parts remaining when changing permissions on an open sheet. An open sheet is now closed if the user loses permission to view it.
  - Skills, abilities and enchantments can only be rolled or used from editable sheets. On other sheets, clicking opens the item sheet instead.
  - Items and effects can now also be edited with right-click.
  - Fix for ingredients not counting towards encumbrance, not stacking and missing the Duplicate option.
  - The worn checkbox is hidden for items that cannot be worn (e.g. Ingredients).
  - Fix for item controls overlapping the table background edge on wide sheets.
  - Fix for inconsistent formatting of read-only text boxes.
  - Fix for armor and helmets not always being swapped when equipping another one.
  - Fix for enchantments on the monster sheet not being usable.
- Tokens
  - When an actor is renamed, there is an option to also rename the prototype token and all tokens of the actor (by @bb46003).
- Combat
  - Rolling a dragon when parrying now gives a counterattack against the attacker, instead of a free attack against another enemy.
  - Fixed localization of confirm button in monster attack dialog.
  - Fix for monsters sometimes making the same attack twice in a row, if the attack uses a sub-table.
  - Fix for damage and healing failing if there is a token without an actor on the scene.
- Magic
  - Fix for general spells getting skill value 0 when using the English core module with other languages.
- Effects
  - Fix for effects affecting derived attributes (e.g. Movement), not being applied until the effect was edited.
- Chat
  - Using an ability now creates a chat message of type "abilityUse", so other modules can react to it (e.g. visual effects or sounds).
  - Damage details and buttons are now hidden from players if the actor no longer exists.
- Journals
  - Fix for display tables overlapping in narrow journal columns.
  - Fix for optional boxes without title overlapping the title bar.
- Dark mode
  - Fix for visibility of editor menu and dropdowns.
- Localization
  - Updated PL language (by @GregorHak)
- Permissions
  - Fixed several permission errors for players, e.g. when another user changes an actor, when viewing sheets they cannot edit, and when rolling on tables without replacement.


## Version 4.1.1
- Character sheet
  - Fix for item disappearing from inventory if the weight field is empty. Any existing items with empty weight will now re-appear in the inventory. The weight field will still be empty so you can easily find the re-appearing items.
  - Fix for ingredients not stacking.
  - Fix for spells on weapons being castable even if the weapon is broken. There will now be a dialog just like when attacking with a broken weapon.
- Journals
  - Fixed formatting when using dropcaps inside info boxes.
- Localization
  - Updated PL language (by @GregorHak)


## Version 4.1

- Magic
  - Gear can be enchanted with spells and charged with willpower.
    - Actors can cast spells from enchanted gear.
    - Actors can use their charged gear, or other owned actors in the same scene, as power sources when casting spells and activating abilities.
  - New spell type Recipe and new item type Ingredient.
    - Casting a Recipe spell can consume ingredients and create a substance.
    - Recipe spells can be cast directly from the Recipe sheet.
    - Substances can contain formulas that depend on the spell's power level. This can be used to create poisons with varying potency and cost, for example.
  - Spells
    - Rank 6 spells cost 3 times the normal WP cost.
    - Added "special" option for casting time and spell duration.
    - Magic tricks now use same execution path as ranked spells.
  - Character sheet
    - Spells moved from Abilities & Spells tab to it's own Spells tab. Displayed if the character has spells.
    - Max number of memorized spells and currently memorized spells shown on spells tab.
    - Spells can be sorted. Sort order will be the same on the main tab.

- Weapons
  - Added Penetrating weapon feature that ignores 1, 2 or 3 armor.

- Journals
  - Images in journals can now be framed by adding the CSS class "frame".
  - Fix for page header being covered by embedded monster and npc cards.
  - @DisplayItem added, can be used to render any item type in journals.
  - Fix for formatting issues in optional and info boxes.

- Chat
  - Items can be posted to chat, from the item or from the owning actor.

- Compendiums
  - Improved support for using compendiums. For example, monster attack tables can now reside in a compendium and function properly.
  - Internal functions that look for items in the world will now look also in compendiums if the item wasn't found.

- Miscellaneous
  - Multiple dice terms allowed in dice formulas, for example [[/damage D10+D6]] and in weapon and spell sheets.
  - Fix for the entire table-roll box not being clickable.



## Version 4.0.1
- Fix for sheets firing multiple events when using the pop-out functionality

## Version 4.0
- General
  - Foundry v14 compatibility
- Active effects
  - Support for custom keys, which enables the use of modules that require those.
- Localization
  - Updated PL translation (by GregorHak).

## Version 3.1.6
- Fix for dropping an item compendium folder on a character.
- Fix for the monster description being rendered in the monster sheet header if the user has Limited permission.

## Version 3.1.5
- Fix for dropping a folder of items on a character. It has not been working since system version 3.0 / Foundry v13.
- Fix for nested monster attack tables not displaying properly in chat (e.g. the Demon's Curse attack).
- Updated PL translation (by GregorHak).

## Version 3.1.4
- Fix for monster defend chat message missing skill reference.
- Fix for items not being draggable on skill and ability tabs.
- Fix for table background inside item text-box.

## Version 3.1.3
- Fix for hover roll/deal damage button not highlighting linked actors.
- Fix for incorrect skill value on character sheet for spells with non-nagic school as skill.

## Version 3.1.2
- Skipped (contained a failed fix)

## Version 3.1.1
- Fix for shift-clicking weapon test resulting in error when there are banes/boons to ignore.

## Version 3.1

- Chat
  - Damage chat cards display a Deal Damage button when there is a target. Hovering the button highlights the targeted token. Right-clicking the chat card gives you more damage dealing options.
  - The token targeted by a chat card can be updated by targeting another token and right-clicking the chat card.
  - Pushing rolls and choosing critical effects now use dialog boxes instead of radio buttons in the chat.
  - The armor bonus against certain damage types is now displayed in the damage info on the damage application chat card.

- Combat
  - Monster attack descriptions are displayed in the Select Monster Attack dialog.
  - Monster attack names now use the table result name when available; otherwise the \<strong\> text in the description is used.
  - Broken weapons get a bane by default.
  - Spell damage now supports damage types.
  - Monsters casting spells will use the skill value of the magic school if they know it; auto success otherwise.

- Resting
  - The stretch rest button now opens a dialog that allows changing the amount to recover and makes it possible to spend the rest without recovering. Pressing Shift or Ctrl while clicking the button skips the dialog and the default values are used. Elves around the world can finally find their inner peace.
  - The shift rest button now opens a dialog that makes it possible to spend the rest without recovering. Pressing Shift or Ctrl while clicking the button skips the dialog.
  - Added a setting which reverses the behavior when clicking the stretch and shift rest buttons, i.e. skips the dialog by default and shows the dialog when pressing Shift or Ctrl when clicking.

- Sheets
  - Dark theme for character & item sheets now have a dark background.
  - Enabled scrollbars on item sheets.
  - Fixed the formatting when replacing edit boxes with a regular paragraph due to Limited & Observer permissions.
  - Improved the display of long names on armor and helmets in the character sheet main tab.
  - Improved the display of long item names in the item sheet header.
  - Fix for the WP box not showing up when an NPC has 0 WP but has spells or abilities.
  - Added localization for sheet types.
  - Short attribute names on boons and banes on items can be written in English or, if localization exists, the preferred language from Foundry's settings. (contributed by bb46003)
  - Sorting based on item names will now handle special characters from different languages correctly (contributed by bb46003)
  - Item sheets for abilities, skills and spells now have the Description tab as the initial tab.

- Localization
  - Updated ES translation (contributed by Tarot)
  - Updated FR translation (contributed by u8slvn)
  - Updated PL translation (contributed by GregorHak)
  - Updated PT-BR translation (contributed by Brn086)

- Misc
  - Added attributions to game-icons.net.
  - Stripped \<p\> from enriched table result.
  - Removed a setting for training that was not used.

- For developers
  - Typed chat messages for damage messages and test messages (skills, weapons, spells, attributes). These messages store all damage and test data in ChatMessage.system. This improves how modules can customize and react to messages. See https://github.com/pafvel/dragonbane/issues/147 for a simple example. Note that html data properties may be removed in a future update since they are now redundant, developers should use ChatMessage.system instead.
  - Item fields now get proper default values.

## Version 3.0.3

- Hotfix
  - Fix for newly added GM note on items disappearing when reloading the world. This issue affects items that don't have a description and existed in the world before v3.0.0. The newly added GM note will re-appear after this fix.

## Version 3.0.2

- Hotfix
  - Fix for item descriptions reverting to their previous value when reloading the world. This issue affects items that existed in the world before v3.0.0. If the item description was modified after 3.0.0, then the modified description will re-appear after this fix.

## Version 3.0.1

- Hotfix
  - Fix for multiple rolls when clicking once

## Version 3.0.0

- General

  - Moved the Dragonbane Official Soundtrack to a separate recommended module.
  - Removed support for Foundry v11 and v12. New system versions will likely only support a single Foundry version.

- UI/UX

  - Converted sheets and dialogs to Foundry ApplicationV2.
    - This is a critical change in order to stay compatible with future Foundry versions and functionality.
    - Better support for native Foundry look and feel.
  - Improved font handling
    - Tried to remove the worst offenders when it comes to drawing text outside their designated areas when using large font sizes.

- Actor and Item sheets

  - Added vertical ellipsis context menu to actor sheets, instead of delete and edit buttons. Added a Duplicate menu option to inventory items.
  - Added GM Notes section to items. When updating, any un-revealed secrets in item descriptions will automatically be moved to the GM Notes section.
  - Added Storage section to character inventory (contribution by @xdy).
    - Items in the Storage section do not contribute to the character's Encumbrance.
    - Active effects on items in the Storage are automatically suppressed.
  - Added tracking and automation for training with teacher (contribution by @xdy).

- Settings

  - Improved the organization of the system's settings screens
  - Added new settings
    - Actor Settings -> Coin Encumbrance: If checked (default), coins will contribute to the character's total encumbrance.
    - Core Module Overrides: Use custom Melee, Ranged, and Magic Mishap Tables + Treasure Table instead of those from the core module.
    - Optional Rules -> Damage Types: If checked (default), armor values may be modified by damage types and weapon actions specific to damage types will be available.

- Localization

  - Updated DE translation (by @Athemis)

- For developers
  - Refactored CSS
    - Changed from using less to scss.
    - Major updates to architecture and organization. If your Dragonbane module uses CSS it may need an update.

## Version 2.6.1

- Combat
  - Fixed an issue where thrown weapons used in melee recieved banes for the target being obscured.

## Version 2.6

- Combat

  - Improved range calculation when tokens are large.
  - Melee actions are no longer hidden when attacking from a distance.
  - Ranged attack is the pre-selected action when attacking from a distance.
  - Prone tokens will default the "Obscured by token" bane to unchecked.
  - Hidden tokens no longer obscure ranged attacks.
  - Active effects now correctly affect range calculations based on character attributes.

- Miscellaneous
  - The drawTreasureCards() function no longer modifies the treasure table, allowing the /treasure command to be run on Foundry v13 without needing ownership permission to the treasure RollTable.
  - Fixed a few mispelled words.

## Version 2.5

- Token Marker

  - Added dragonbane token frame as the default token marker.

- Miscellaneous

  - Improved roll message formatting, making it easier for modules to parse.
    - Automated Animations should now work with Dragonbane again.

## Version 2.4

- Bug fix

  - Fix for error message when monsters have weapon items

## Version 2.3

- Monster Attacks

  - Fix for broken skill link when doing a monster defend action.

- Localization

  - Updated ES translation (by Tarot).

## Version 2.2

- Token Drag Measurement

  - The Foundry v13 Token Drag Measurement tool will display the total distance in yellow if the distance exceeds the characters movement attribute, or red if the distance exceeds twice the movement attribute.

- Ranged Combat

  - Ranged attacks receive a bane at point blank range or if the distance to target is above max range. If the distance is more than twice the max range the player will be shown a dialog asking for confirmation. (partially contributed by @BartekB)
  - Ranged attacks will receive a bane if the line of sight between the attacker and the target intersects other tokens or walls. (partially contributed by @BartekB)

- Monster Attacks

  - When rolling for damage from a monster attack on a prone target, there will be a dialog asking if D6 damage should be added.
  - Fix for monster attack names not being shown in the monster attack dialog if they were edited in the Foundry v13 table editor.

- Miscellaneuos
  - Links to skills, spells and weapons will be shown in chat when they are used (similar to heroic abilities).

## Version 2.1

- Fix for playlists not visible (v13)
- Fix for incorrect Monster Attack chat message formatting (v13)

## Version 2.0.release

- Foundry VTT version 13 support

  - Compatible with Foundry versions 12 and 13.
  - Support for version 11 has been dropped.

- Miscellaneous

  - When expanding die rolls in chat, d20 results will be highlighted green for 1 and red for 20 instead of the other way around (contribution by @BartekB).
  - Fix for incorrect details when expanding roll results on pushed rolls in some situations (contribution by @BartekB).
  - Improved handling of the general magic school on spells when core module language is different from the language in settings. Requires 2.0 version of the core module to have effect.

## Version 1.9.5

- Character Sheets

  - Fix for conditions as status effects being duplicated on tokens.

- Official Soundtrack

  - Changed file format from mp3 to ogg. (Conversion by @Sasmira)

- Miscellaneous
  - Replaced non-viewboxed svg icons with webp.
  - The default Foundry active effect config sheet has been disabled.
  - Fix for button visibility in header controls in AppV2 dark mode.

## Version 1.9.4

- Official Soundtrack

  - The official Dragonbane soundtrack by Andreas Lundström is included in a separate compendium that can be imported into your world.

- Character Sheets

  - Conditions show as status effects on tokens.
  - Items in the inventory stack automatically when dropped if they are identical (by BartekB).
  - Kin and Profession abilities can be deleted directly from character sheet.
  - Fix for profession's Key attribute resetting.
  - HP, WP and currency can no longer be negative.

- Miscellaneous

  - Fix for color on scroll bar and standard dialog buttons on v12.

- Localization

  - Updated ES localization to more closely match the official rule book (by Tarot).
  - Updated FR localization (by @Sasmira).
  - Updated PL localization (by BartekB).

- For developers
  - Refactored CSS for fonts so they can be changed in one place.
  - Moved Encumbrance from sheet to actor.
  - Moved WP/HP change from prepareDerivedData() to \_preUpdate() in order to not trigger updates within updates.

## Version 1.9.3

- Character Sheets

  - Red text if over-encumbered now works again (by @Athemis).
  - Removed error when active effect tried to modify a missing attribute, for example an active effect modifying WP on a Monster.

- Journals

  - NPCs & Monsters now use base value in journals instead of the value affected by active effects.

- Miscellaneous

  - Increased resolution of splash image.
  - Added support for pre-generated thumbnails for scenes in adventures.

- Localization

  - Updated FR localization (by @Sasmira).

## Version 1.9.2

- Miscellaneous fixes

  - Fix for allowing dragon rolls to be pushed.
  - Fix for warning when weapon range is an empty string.
  - Fix for not being able to set WP to 0 on NPCs.
  - Fix for WP not updating correctly on older Foundry version.

- Journals

  - Edit button always visible in journals.
    - prevents an issue that sometimes makes the sheet offset a bit when displaying the edit button and that the invisible button doesn't show when you think it should.
  - Info boxes and tables can now have Header 2 title.
  - Nested list items now display correctly in room descriptions.
  - Hide trained flag now also hides the skill in NPC descriptions.

- Localization

  - Updated localisation for pt-br (by Roberto Pedroso)
  - Updated localisation for zh-tw (by Marc Ye)

- For developers
  - Ensured that the CONFIG.DoD localisation values are used and moved everything to look at CONFIG.DoD (by @Bithir)
    - This makes it possible to programmatically extend weapon features and damage types, with localization support.

## Version 1.9.1

- Journals

  - Added display options for tables

- Fixes for bugs introduced in 1.9.0

  - Fixed incorrect calculation of movement bonus from ability
  - Fixed backpacks not working
  - Fix for same monster attack occuring twice in a row
  - Added missing localization key (by @xdy)

- Miscellaneous

  - Lowest movement is now 0 instead of 1
  - Changed drocap styling
  - Changed table caption header size
  - Improved regex for damage (by @bithir)

- Localization
  - Updated ES translation (by Tarot)

## Version 1.9.0

- Database upgrade

  - Updated database from v10 to v11. This means that Foundry v10 is no longer supported.

- New Item type: Injury.

  - Injuries can have temporary effects, see Active Effects below,
  - If the healing time is a dice formula, it can be rolled from the character sheet.
  - The healing time can be reduced/increased by left/right clicking.
  - When resting or passing a shift of time, the player will be asked if any un-healed inuries should have their healing time reduced.
  - When the healing time is reduced to zero, the player will be asked if the Injury should be removed.

- Active Effects

  - Active effects can be created directly on Actors or on the following Item sub-types: Ability, Armor, Helmet, Injury, Item and Weapon.
  - Active effects can be used to modify attributes and derived ratings.
  - Active effects can be set to only affect the character when the item that has the effect is equipped.

- Character, NPC and Monster sheets

  - Added tab for Effects (& Injuries).
  - Values directly affected by an active effect are shown in a highlighted color and get a tooltip with the original value.
  - Magic tricks are now listed separately from spells.

- Journals

  - Magic tricks are now listed separately from spells in NPC descriptions.
  - NPCs and Monsters can now have special formatting on their name in order to distinguish named NPCs and monsters.

- Bug fixes

  - Fixed bug that death roll failed when closing the roll dialog.
  - Fix for error when monster attack description is missing &lt;b&gt; tag.
  - Monster attacks now respect the roll mode.
  - Changed label from "Find weak point" to "Find weak spot".
  - Added speaker to some chat messages.

- Miscellaneous

  - Showing the checkbox for equipping all Items is now default true.
  - Automatic token size based on monster size.
  - Support for abilities on hotbar.

- Localization

  - Updated ES translation (by Tarot)

- For developers
  - The system now uses datamodels instead of template.json (contribution by @xdy).
  - Hot reload is now supported (contribution by @xdy).
  - Added data to give AA access to ability uses (contribution from @rayners)
  - maxEncumbrance was moved from the actor sheet to the actor.

## Version 1.8.3

- Characters Sheet / Settings

  - Added option to disable automatic improvement checkmarks on Dragon and Demon rolls (by @xdy).

- Localization

  - Updated ES translation (by Tarot).
  - Updated PT-BR translation (by Roberto Pedroso).

- Foundry v12 compatibility

  - Fix for incorrect default age when creating a character in v12.
  - Fixed a number of deprecation warnings.

- Miscellaneous (for developers)
  - Added eslint to vscode project.
  - Fixed lint warnings (contributions by @xdy).
  - Updated gulp to 5.0.0 (by @xdy).
  - Added documentation of DoDTest option parameters.

## Version 1.8.2

- Combat
  - Players can no longer use the selection method for dealing damage. This was a source of confusion and frequently made players deal damage to their own characters.
  - Setting to allow GMs to use the selection method for dealing damage.
- NPC & Monster sheets
  - Look for Backspace key as well as Delete. This will allow Mac users to use the Delete key without modifiers when deleting items from the main tab of the NPC and Monster sheets. (by @rayners)
- Bug fixes
  - Fix for weapon tests not working if a token on the scene is missing its actor.
  - Fix for floating point precision when calculating encumbrance.
  - Minor visual fixes
- Localization
  - Updated FR localization. (by @Harfang)
- Miscellaneous
  - A few minor improvements for module and macro creators (see github for details)

## Version 1.8.1

- Monsters & Characters
  - Fix for Monster size and Character age being incorrect when importing them for the first time.
  - NOTE! If you already imported the Bestiary, you must re-import it to get the correct size on Monsters.
- Localization
  - Updated ES localization (by Tarot).

## Version 1.8.0

- Monsters
  - Select Monster Attack. The default behavior when clicking the Monster Attack button is to open a dialog where you can choose to make a specific attack or a random attack. Skip the dialog and make a random attack by holding SHIFT or CTRL while clicking the button. The default behavior can be reversed in Game Settings.
- Characters
  - Training skills
    - Added dialog box when marking a skill for improvement when the intent probably was to train the skill.
    - Changed labels and added tooltips on character sheet.
  - Setting for using world skills for new characters.
  - Removed HP/WP roll on shift rest (by @rayners).
  - DSN die when resting a round is now always green.
- NPCs
  - Added Encumbrance to NPCs.
- Items
  - Added Enchanted weapon feature.
- Macros
  - Added macros for attribute tests. The macros also work for NPCs & Monsters.
- Journal
  - Fixed spelling errors in Introduction journal.
  - Adjusted bottom margin on info box.
- Localization
  - Updated german localization (by @KaiderWeise).
  - Added french localization (by @Harfang).
- Miscellaneous
  - Prevent double-clicks when clicking on buttons in chat messages.
  - Warning when deleting actor that has tokens on scenes.
  - Graceful handling of damage application on token without actor.
  - Replaced .data with .system in handlebars.

## Version 1.7.1

- Journals
  - Show WP on NPCs in Journals, even if they don't have spells or abilities.
  - Minor layout change for NPCs in Journals.
- Localization
  - Updated ES (by Tarot)
  - Changed from "zh-TW" to "zh-tw" in order to match with Foundry's localization.
- Miscellaneous
  - Changed warning for missing table link to a log message in order to avoid spammin warning messages. This could happen if the upcoming Bestiary is imported without the Core module, for example.

## Version 1.7.0

- Characters & NPCs
  - Added rest tracking and rest reset button on the Character sheet.
  - The WP box for NPCs will be visible even if the NPC doesn't have have abilities or spells. This was unintentionally added already in version 1.6.0.
  - Setting for hiding WP box on NPCs when WP is zero and the NPC doesn't have abilities or spells (enabled by default).
- Journals
  - Added box style for abilitiy enrichment: @DisplayAbilityBox.
  - Support for h3 tag in @DisplayTable.
- Miscellaneous
  - The rollItem macro now correctly considers targets.
  - Added helper function to update spells on actors: game.dragonbane.updateSpells(). Running this command in the console will check all spells on actors and overwrite each spell with the first found spell in the world that has the same name. The magic school will not be changed due to localization of the General spell school. Backing up the world before running this command is recommended.
- Bug fixes
  - Fix for weapon rolls not working without an active scene.
  - Fix for incorrect checkbox behavior when wearing memento.
  - Corrected input validation formula for spell damage.
  - Gracefully handle missing or incorrect magic school on spells.
- Updated/added localization
  - ES by Tarot
  - GE by @KaiderWeise
  - PT-BR by Roberto Pedroso | Shaolin
  - ZH-TW by Marc (YBY)

## Version 1.6.0

- Characters & NPCs
  - Characters can equip any gear.
    - Enable this feature using the Equip Items setting.
    - Equipped gear does not contribute towards encumbrance.
  - Newly created Characters & NPCs get their skills from the currently active core module
    - If no core module is active, they get skills from the world as before.
- Monsters
  - Monsters can receive and cast spells and magic tricks.
    - Monsters always succeed when casting spells.
  - Monsters don't get any skills on creation
    - Skills can be added manually, as usual
- Spells
  - Spells can heal using negative damage
    - If the spell's damage starts with a "-" sign, it's a healing spell
  - Spell targets are announced in chat messages.
  - Added WP change info in chat message for magic tricks.
- Miscellaneous
  - Added listeners so that [[/damage \<formula\>]] works in item and actor descriptions.

## Version 1.5.1

- Fix for Monster Defend not working.
- Fix for decks going out of sync if there were drawn cards when the draw deck is re-imported.
- Removed bonus when making ranged attack on prone target.
- Added Spanish localization (contribution by Tarot).

## Version 1.5.0

- Combat

  - Improved combat chat messages
    - Players with Observer permission or higher can view detailed damage info.
    - Damage dealt can be hidden from chat message based on permissions and configurable settings.
    - Fixed some minor formatting issues in chat messages.
  - Scrolling status text
    - Scrolling status text now support changes in in HP and WP. They follow the same rules for visibility as chat messages.
  - Automation
    - NPCs, Monster and Characters will get marked as Dead automatically based on configurable settings.
    - Attacks on a prone target automatically gets a Boon and bonus damage.

- Character Sheet

  - Prevent Advancement Marks from advancing skill beyond 18. Contributed by @Bithir.
  - Skill values can now go below base chance. If entering zero or empty value, it will reset to base chance.
  - Fix for character sheet sometimes not updating when skill value reset to base chance.
  - Added tooltips on Abilities tab, explaining how to add Profession, Kin and Heroic Abilities.

- Monster Sheet

  - Fix for performance bug when dropping table on monster sheet.
  - Fix for same monster attack sometime occuring twice in a row.

- Items Sheets

  - Support drag'n'drop for Abilities onto the Kin item sheet.
  - Character now updates properly when the Ability on the Kin sheet is changed.
  - Removed advancement checkbox from Skill sheet.
  - Support for attributes in Item Banes & Boons. Use the non-localized short attribute names: STR, CON, etc.

- Settings
  - Setting for minimum permission level to view amount of damage done to an actor.
  - Settings for automatically marking actors as Dead.

Localization

- Added italian localization. Contributed by @FR4NC35C0.

## Version 1.4.0

- Character Sheet

  - Death Rolls now use the standard roll dialog.
  - Removed skill values for Magic tricks.
  - Equipping a weapon with quantity greater than one now only equips one weapon, not the entire stack.
  - Changed labels from main/offhand to left/right, matching the icons. The system currently doesn't make a difference between main and offhand, so this change will make it less confusing for some right-handed players.
  - Weapons, Armor and Helmets can be Tiny items.

- Journal

  - Minor formatting improvements in the Gear lists.

- Monsters

  - Monsters can't have spells anymore. They could before, but there was an error trying to cast spells because monsters don't have WP.

- Chat & Combat
  - Healing and damage can be applied from normal die rolls.

## Version 1.3.3

- Added boons & banes to die roll tooltip.

## Version 1.3.2

- Fix for NPC weapon actions not working.
- Reverted boons & banes in die roll tooltip.

## Version 1.3.1

- Fix for RollTables not working

## Version 1.3.0

- Character Sheet
  - Death Roll automation.
  - Confirmation dialog when deleting items from character.
- Weapons
  - Bane when using weapon with higher STR requirement than character's STR.
  - Lower STR requirement when wielding 1h weapon with both hands.
  - Bludgeoning can be combined with Slashing/Piercing.
- Spells
  - Magic tricks always succeed.
- Boons & Banes
  - Gear can have boons & banes.
  - Added boons & banes to die roll tooltip.
- YZE Combat integration
  - Default settings for Year Zero Combat (by @aMediocreDad).
    - will be applied the first time the module is loaded after this update.
- Localization
  - Added German localization (by KaiderWeise).
  - Updated Brazilian Portuguese localization (by Roberto Pedroso).

## Version 1.2.0

- Characters
  - Skill advancement automation. Contribution from @aMediocreDad.

## Version 1.1.0

- Weapons
  - New weapon feature: Unarmed. Unarmed weapons do not count towards weapons at hand.
  - All melee weapons can now Topple.
  - Toppling weapons get a Boon on Topple.
  - Fixed bug where pushing a weapon roll always resulted in the default action
- Characters
  - Prevent having more than 3 weapons at hand after dragging and dropping on the inventory tab.
- Monsters and NPCs
  - Items can be created on the inventory tab.
- Miscellaneous
  - Removed error message when deleted token is referenced in chat message
  - Chat message text is always selectable
  - Fixed spelling error in introduction journal.
  - Changed how Death Rolls are updated.
  - Disheartened is now written in full in the chat log.
  - Condition labels on the character sheet will be clipped if too long.
  - Added Brazilian Portuguese localization

## Version 1.0.0

- General
  - Added custom 3D dice for Dice So Nice.
  - Removed repetition on background image.
- Characters
  - Enabled dragging items from Observable characters.
  - Checking Memento on an item unchecks existing Memento.
- Spells
  - Changed label from Distance to Range in spell list journal.
  - Fixed double damage on spell crit.
  - Fixed CTRL/SHIFT+spell draining all WP.

## Version 0.0.4

- Characters
  - Create items from the inventory tab on the character sheet.
  - Option to hide skill from Trained Skills.
- Monsters
  - Weapons on the monster sheet can be right-clicked.
  - Monster weapon damage can be used with targeting.
- Chat & Combat
  - Added option to deal damage ignoring armor.
  - Actions on chat cards are only visible for owners.
  - Added attribute name after condition when prompted to push a roll.
  - Fixed bug where WP was not refunded when choosing that option on a spell crit on a pushed roll.
- Items
  - Count on items renamed to Quantity.
  - Added tooltips to skill sheet.
  - Added input validation for spell damage.
  - Thrown weapons are always considered melee weapons, even if range >= 10.
- Journal
  - Added instructions on how to use YZE Combat.
- General
  - Fixed some localization issues.
