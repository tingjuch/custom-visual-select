/*
*  Power BI Visual CLI
*
*  Copyright (c) Microsoft Corporation
*  All rights reserved.
*  MIT License
*/
"use strict";

import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { createRoot, Root } from "react-dom/client";
import { createElement } from "react";

import "./../style/visual.less";

import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import IVisual = powerbi.extensibility.visual.IVisual;
import DataView = powerbi.DataView;

import { VisualFormattingSettingsModel } from "./settings";
import { CreatableSelectComponent } from "./components/CreatableSelectComponent";
import { SelectOption, VisualSettings } from "./types";

export class Visual implements IVisual {
    private target: HTMLElement;
    private root: Root;
    private formattingSettings: VisualFormattingSettingsModel;
    private formattingSettingsService: FormattingSettingsService;
    private host: powerbi.extensibility.visual.IVisualHost;

    constructor(options: VisualConstructorOptions | undefined) {
        console.log('Visual constructor', options);
        this.formattingSettingsService = new FormattingSettingsService();

        if (!options) {
            throw new Error('VisualConstructorOptions is required');
        }

        this.target = options.element;
        this.host = options.host;

        // Set overflow visible on visual container and all parents to allow dropdown to escape
        this.enableOverflow();

        // Create React root
        this.root = createRoot(this.target);

        // Initial render with default settings
        this.formattingSettings = new VisualFormattingSettingsModel();
        this.renderComponent([], []);
    }

    private enableOverflow(): void {
        // Traverse up the DOM tree and set overflow:visible on all parent elements
        // This allows the dropdown menu to escape the Power BI visual container
        let element: HTMLElement | null = this.target;
        while (element) {
            element.style.overflow = 'visible';
            element = element.parentElement;
        }
    }

    private parseDataView(dataView: DataView | undefined): { options: SelectOption[], selectedValues: SelectOption[] } {
        const options: SelectOption[] = [];
        const selectedValues: SelectOption[] = [];

        if (!dataView?.categorical?.categories?.[0]) {
            // Return sample data if no data is bound
            return {
                options: [
                    { value: 'option1', label: 'Option 1' },
                    { value: 'option2', label: 'Option 2' },
                    { value: 'option3', label: 'Option 3' }
                ],
                selectedValues: []
            };
        }

        const category = dataView.categorical.categories[0];
        const values = category.values;

        values.forEach((value, index) => {
            const label = String(value);
            options.push({
                value: `option-${index}`,
                label: label
            });
        });

        return { options, selectedValues };
    }

    private getSettings(): VisualSettings {
        const card = this.formattingSettings?.selectSettingsCard;
        return {
            isMulti: card?.isMulti?.value ?? true,
            placeholder: card?.placeholder?.value ?? "Select or create options...",
            isClearable: card?.isClearable?.value ?? true,
            isSearchable: card?.isSearchable?.value ?? true
        };
    }

    private renderComponent(options: SelectOption[], selectedValues: SelectOption[]) {
        const settings = this.getSettings();

        const handleSelectionChange = (selected: SelectOption[]) => {
            console.log('Selection changed:', selected);
            // Here you could implement selection syncing with Power BI if needed
        };

        const handleCreateOption = (inputValue: string) => {
            console.log('New option created:', inputValue);
        };

        this.root.render(
            createElement(CreatableSelectComponent, {
                options,
                selectedValues,
                settings,
                onSelectionChange: handleSelectionChange,
                onCreateOption: handleCreateOption
            })
        );
    }

    public update(options: VisualUpdateOptions) {
        if (options.dataViews?.[0]) {
            this.formattingSettings = this.formattingSettingsService.populateFormattingSettingsModel(
                VisualFormattingSettingsModel,
                options.dataViews[0]
            );
        }

        console.log('Visual update', options);

        const { options: selectOptions, selectedValues } = this.parseDataView(options.dataViews?.[0]);
        this.renderComponent(selectOptions, selectedValues);
    }

    public getFormattingModel(): powerbi.visuals.FormattingModel {
        return this.formattingSettingsService.buildFormattingModel(this.formattingSettings);
    }
}
