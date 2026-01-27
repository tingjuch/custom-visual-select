/*
 *  Power BI Visualizations
 *
 *  Copyright (c) Microsoft Corporation
 *  All rights reserved.
 *  MIT License
 */

"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

/**
 * Select Settings Card
 */
class SelectSettingsCard extends FormattingSettingsCard {
    isMulti = new formattingSettings.ToggleSwitch({
        name: "isMulti",
        displayName: "Multi-select",
        description: "Allow selecting multiple options",
        value: true
    });

    isClearable = new formattingSettings.ToggleSwitch({
        name: "isClearable",
        displayName: "Clearable",
        description: "Allow clearing all selections",
        value: true
    });

    isSearchable = new formattingSettings.ToggleSwitch({
        name: "isSearchable",
        displayName: "Searchable",
        description: "Allow searching/filtering options",
        value: true
    });

    placeholder = new formattingSettings.TextInput({
        name: "placeholder",
        displayName: "Placeholder",
        description: "Placeholder text when no selection",
        value: "Select or create options...",
        placeholder: "Enter placeholder text"
    });

    name: string = "selectSettings";
    displayName: string = "Select Settings";
    slices: Array<FormattingSettingsSlice> = [
        this.isMulti,
        this.isClearable,
        this.isSearchable,
        this.placeholder
    ];
}

/**
 * Visual settings model class
 */
export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    selectSettingsCard = new SelectSettingsCard();

    cards = [this.selectSettingsCard];
}
