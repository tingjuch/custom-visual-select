import { SelectOption, DropdownSettings } from '../types';

export interface VanillaCreatableSelectProps {
    container: HTMLElement;
    options: SelectOption[];
    selectedValue?: SelectOption | null;
    settings: DropdownSettings;
    onSelectionChange?: (selected: SelectOption | null) => void;
    onCreateOption?: (inputValue: string) => void;
}

export class VanillaCreatableSelect {
    private container: HTMLElement;
    private options: SelectOption[];
    private filteredOptions: SelectOption[];
    private selectedValue: SelectOption | null;
    private settings: DropdownSettings;
    private onSelectionChange?: (selected: SelectOption | null) => void;
    private onCreateOption?: (inputValue: string) => void;

    // DOM Elements
    private wrapper: HTMLDivElement;
    private control: HTMLDivElement;
    private valueContainer: HTMLDivElement;
    private input: HTMLInputElement;
    private placeholder: HTMLDivElement;
    private selectedDisplay: HTMLDivElement;
    private clearButton: HTMLDivElement;
    private indicatorSeparator: HTMLDivElement;
    private dropdownIndicator: HTMLDivElement;
    private menu: HTMLDivElement;
    private menuList: HTMLDivElement;

    // State
    private isOpen: boolean = false;
    private highlightedIndex: number = -1;
    private inputValue: string = '';

    // Bound handlers for cleanup
    private boundHandleDocumentClick: (e: MouseEvent) => void;
    private boundHandleDocumentKeydown: (e: KeyboardEvent) => void;

    constructor(props: VanillaCreatableSelectProps) {
        this.container = props.container;
        this.options = [...props.options];
        this.filteredOptions = [...props.options];
        this.selectedValue = props.selectedValue || null;
        this.settings = props.settings;
        this.onSelectionChange = props.onSelectionChange;
        this.onCreateOption = props.onCreateOption;

        this.boundHandleDocumentClick = this.handleDocumentClick.bind(this);
        this.boundHandleDocumentKeydown = this.handleDocumentKeydown.bind(this);

        this.wrapper = document.createElement('div');
        this.control = document.createElement('div');
        this.valueContainer = document.createElement('div');
        this.input = document.createElement('input');
        this.placeholder = document.createElement('div');
        this.selectedDisplay = document.createElement('div');
        this.clearButton = document.createElement('div');
        this.indicatorSeparator = document.createElement('div');
        this.dropdownIndicator = document.createElement('div');
        this.menu = document.createElement('div');
        this.menuList = document.createElement('div');

        this.render();
        this.attachEventListeners();
    }

    private render(): void {
        this.container.innerHTML = '';
        this.injectStyles();

        // Wrapper
        this.wrapper.className = 'vcs-wrapper';

        // Control (main clickable area)
        this.control.className = 'vcs-control';

        // Value container
        this.valueContainer.className = 'vcs-value-container';

        // Placeholder
        this.placeholder.className = 'vcs-placeholder';
        this.placeholder.textContent = this.settings.placeholder;

        // Selected value display
        this.selectedDisplay.className = 'vcs-single-value';
        this.selectedDisplay.style.display = 'none';

        // Input
        this.input.className = 'vcs-input';
        this.input.type = 'text';
        this.input.autocomplete = 'off';
        this.input.autocapitalize = 'none';
        this.input.spellcheck = false;
        this.input.tabIndex = 0;

        this.valueContainer.appendChild(this.placeholder);
        this.valueContainer.appendChild(this.selectedDisplay);
        this.valueContainer.appendChild(this.input);

        // Indicators container
        const indicatorsContainer = document.createElement('div');
        indicatorsContainer.className = 'vcs-indicators';

        // Clear button
        this.clearButton.className = 'vcs-clear-indicator';
        this.clearButton.innerHTML = `<svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M14.348 14.849c-0.469 0.469-1.229 0.469-1.697 0l-2.651-3.030-2.651 3.029c-0.469 0.469-1.229 0.469-1.697 0-0.469-0.469-0.469-1.229 0-1.697l2.758-3.15-2.759-3.152c-0.469-0.469-0.469-1.228 0-1.697s1.228-0.469 1.697 0l2.652 3.031 2.651-3.031c0.469-0.469 1.228-0.469 1.697 0s0.469 1.229 0 1.697l-2.758 3.152 2.758 3.15c0.469 0.469 0.469 1.229 0 1.698z"></path></svg>`;
        this.clearButton.style.display = 'none';
        this.clearButton.title = 'Clear';

        // Indicator separator
        this.indicatorSeparator.className = 'vcs-indicator-separator';

        // Dropdown indicator
        this.dropdownIndicator.className = 'vcs-dropdown-indicator';
        this.dropdownIndicator.innerHTML = `<svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"></path></svg>`;

        if (this.settings.isClearable) {
            indicatorsContainer.appendChild(this.clearButton);
        }
        indicatorsContainer.appendChild(this.indicatorSeparator);
        indicatorsContainer.appendChild(this.dropdownIndicator);

        this.control.appendChild(this.valueContainer);
        this.control.appendChild(indicatorsContainer);

        // Menu (dropdown)
        this.menu.className = 'vcs-menu';
        this.menu.style.display = 'none';

        this.menuList.className = 'vcs-menu-list';
        this.menu.appendChild(this.menuList);

        this.wrapper.appendChild(this.control);
        this.wrapper.appendChild(this.menu);
        this.container.appendChild(this.wrapper);

        this.updateDisplay();
    }

    private injectStyles(): void {
        const styleId = 'vcs-styles';
        if (document.getElementById(styleId)) return;

        const styles = document.createElement('style');
        styles.id = styleId;
        styles.textContent = `
            .vcs-wrapper {
                position: relative;
                width: 100%;
                min-width: 200px;
                font-family: "Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif;
                font-size: 14px;
                box-sizing: border-box;
            }

            .vcs-wrapper * {
                box-sizing: border-box;
            }

            .vcs-control {
                display: flex;
                align-items: center;
                justify-content: space-between;
                min-height: 38px;
                background-color: hsl(0, 0%, 100%);
                border: 1px solid hsl(0, 0%, 80%);
                border-radius: 4px;
                cursor: pointer;
                transition: border-color 0.15s ease, box-shadow 0.15s ease;
            }

            .vcs-control:hover {
                border-color: hsl(0, 0%, 70%);
            }

            .vcs-control.vcs-focused {
                border-color: #2684ff;
                box-shadow: 0 0 0 1px #2684ff;
            }

            .vcs-value-container {
                display: flex;
                flex: 1;
                flex-wrap: wrap;
                align-items: center;
                padding: 2px 8px;
                position: relative;
                overflow: hidden;
            }

            .vcs-placeholder {
                color: hsl(0, 0%, 50%);
                margin-left: 2px;
                margin-right: 2px;
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: calc(100% - 8px);
            }

            .vcs-single-value {
                color: hsl(0, 0%, 20%);
                margin-left: 2px;
                margin-right: 2px;
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: calc(100% - 8px);
            }

            .vcs-input {
                color: hsl(0, 0%, 20%);
                background: transparent;
                border: none;
                outline: none;
                padding: 0;
                margin: 2px;
                font-family: inherit;
                font-size: inherit;
                width: 100%;
                min-width: 2px;
                opacity: 1;
            }

            .vcs-input:focus {
                outline: none;
            }

            .vcs-indicators {
                display: flex;
                align-items: center;
                align-self: stretch;
                flex-shrink: 0;
            }

            .vcs-clear-indicator,
            .vcs-dropdown-indicator {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 8px;
                color: hsl(0, 0%, 60%);
                transition: color 0.15s ease;
            }

            .vcs-clear-indicator:hover,
            .vcs-dropdown-indicator:hover {
                color: hsl(0, 0%, 40%);
            }

            .vcs-clear-indicator svg,
            .vcs-dropdown-indicator svg {
                fill: currentColor;
            }

            .vcs-indicator-separator {
                align-self: stretch;
                background-color: hsl(0, 0%, 80%);
                margin-bottom: 8px;
                margin-top: 8px;
                width: 1px;
            }

            .vcs-menu {
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                z-index: 9999;
                background-color: hsl(0, 0%, 100%);
                border-radius: 4px;
                box-shadow: 0 0 0 1px hsla(0, 0%, 0%, 0.1), 0 4px 11px hsla(0, 0%, 0%, 0.1);
                margin-top: 4px;
                overflow: hidden;
            }

            .vcs-menu-list {
                max-height: 300px;
                overflow-y: auto;
                padding: 4px 0;
            }

            .vcs-option {
                padding: 8px 12px;
                cursor: pointer;
                user-select: none;
                color: hsl(0, 0%, 20%);
                background-color: transparent;
                transition: background-color 0.1s ease;
            }

            .vcs-option:hover,
            .vcs-option.vcs-highlighted {
                background-color: #deebff;
            }

            .vcs-option.vcs-selected {
                background-color: #2684ff;
                color: white;
            }

            .vcs-option.vcs-selected.vcs-highlighted {
                background-color: #2684ff;
            }

            .vcs-option.vcs-create-option {
                color: #2684ff;
            }

            .vcs-no-options {
                padding: 8px 12px;
                color: hsl(0, 0%, 50%);
                text-align: center;
            }

            .vcs-menu-portal {
                position: fixed;
                z-index: 9999;
            }
        `;
        document.head.appendChild(styles);
    }

    private attachEventListeners(): void {
        // Control click
        this.control.addEventListener('mousedown', (e) => {
            e.preventDefault();
            if (!this.isOpen) {
                this.openMenu();
            }
            this.input.focus();
        });

        // Input events
        this.input.addEventListener('focus', () => {
            this.control.classList.add('vcs-focused');
        });

        this.input.addEventListener('blur', () => {
            this.control.classList.remove('vcs-focused');
        });

        this.input.addEventListener('input', () => {
            this.handleInputChange();
        });

        this.input.addEventListener('keydown', (e) => {
            this.handleInputKeydown(e);
        });

        // Clear button
        this.clearButton.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.clearSelection();
        });

        // Document click (close on outside click)
        document.addEventListener('mousedown', this.boundHandleDocumentClick);

        // Document keydown for escape
        document.addEventListener('keydown', this.boundHandleDocumentKeydown);
    }

    private handleDocumentClick(e: MouseEvent): void {
        if (!this.wrapper.contains(e.target as Node)) {
            this.closeMenu();
        }
    }

    private handleDocumentKeydown(e: KeyboardEvent): void {
        if (e.key === 'Escape' && this.isOpen) {
            this.closeMenu();
            this.input.blur();
        }
    }

    private handleInputChange(): void {
        this.inputValue = this.input.value;
        this.filterOptions();
        this.updateDisplay();

        if (!this.isOpen) {
            this.openMenu();
        }

        this.renderMenuOptions();
    }

    private handleInputKeydown(e: KeyboardEvent): void {
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (!this.isOpen) {
                    this.openMenu();
                } else {
                    this.highlightNext();
                }
                break;

            case 'ArrowUp':
                e.preventDefault();
                if (this.isOpen) {
                    this.highlightPrevious();
                }
                break;

            case 'Enter':
                e.preventDefault();
                if (this.isOpen) {
                    this.selectHighlighted();
                } else {
                    this.openMenu();
                }
                break;

            case 'Tab':
                if (this.isOpen) {
                    this.selectHighlighted();
                }
                break;

            case 'Escape':
                if (this.isOpen) {
                    e.stopPropagation();
                    this.closeMenu();
                }
                break;

            case 'Backspace':
                if (this.inputValue === '' && this.selectedValue && this.settings.isClearable) {
                    this.clearSelection();
                }
                break;
        }
    }

    private filterOptions(): void {
        const searchTerm = this.inputValue.toLowerCase().trim();

        if (searchTerm === '') {
            this.filteredOptions = [...this.options];
        } else {
            this.filteredOptions = this.options.filter(option =>
                option.label.toLowerCase().includes(searchTerm)
            );
        }

        // Reset highlighted index
        this.highlightedIndex = this.filteredOptions.length > 0 ? 0 : -1;
    }

    private openMenu(): void {
        if (this.isOpen) return;

        this.isOpen = true;
        this.menu.style.display = 'block';
        this.filterOptions();
        this.renderMenuOptions();
        this.dropdownIndicator.style.transform = 'rotate(180deg)';
    }

    private closeMenu(): void {
        if (!this.isOpen) return;

        this.isOpen = false;
        this.menu.style.display = 'none';
        this.inputValue = '';
        this.input.value = '';
        this.highlightedIndex = -1;
        this.dropdownIndicator.style.transform = '';
        this.updateDisplay();
    }

    private renderMenuOptions(): void {
        this.menuList.innerHTML = '';

        const hasExactMatch = this.options.some(
            opt => opt.label.toLowerCase() === this.inputValue.toLowerCase().trim()
        );

        // Render filtered options
        this.filteredOptions.forEach((option, index) => {
            const optionEl = this.createOptionElement(option, index);
            this.menuList.appendChild(optionEl);
        });

        // Add "Create" option if there's input text and no exact match
        if (this.inputValue.trim() !== '' && !hasExactMatch) {
            const createOption = this.createCreateOptionElement();
            this.menuList.appendChild(createOption);

            // If no filtered options, highlight the create option
            if (this.filteredOptions.length === 0) {
                this.highlightedIndex = 0;
                createOption.classList.add('vcs-highlighted');
            }
        }

        // Show "No options" message if nothing to show
        if (this.filteredOptions.length === 0 && this.inputValue.trim() === '') {
            const noOptions = document.createElement('div');
            noOptions.className = 'vcs-no-options';
            noOptions.textContent = 'No options';
            this.menuList.appendChild(noOptions);
        }
    }

    private createOptionElement(option: SelectOption, index: number): HTMLDivElement {
        const optionEl = document.createElement('div');
        optionEl.className = 'vcs-option';
        optionEl.textContent = option.label;
        optionEl.dataset.index = String(index);
        optionEl.dataset.value = option.value;

        if (this.selectedValue && this.selectedValue.value === option.value) {
            optionEl.classList.add('vcs-selected');
        }

        if (index === this.highlightedIndex) {
            optionEl.classList.add('vcs-highlighted');
        }

        optionEl.addEventListener('mouseenter', () => {
            this.highlightedIndex = index;
            this.updateHighlight();
        });

        optionEl.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.selectOption(option);
        });

        return optionEl;
    }

    private createCreateOptionElement(): HTMLDivElement {
        const createEl = document.createElement('div');
        createEl.className = 'vcs-option vcs-create-option';
        createEl.textContent = `Create "${this.inputValue.trim()}"`;
        createEl.dataset.create = 'true';

        const createIndex = this.filteredOptions.length;

        if (createIndex === this.highlightedIndex) {
            createEl.classList.add('vcs-highlighted');
        }

        createEl.addEventListener('mouseenter', () => {
            this.highlightedIndex = createIndex;
            this.updateHighlight();
        });

        createEl.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.createNewOption(this.inputValue.trim());
        });

        return createEl;
    }

    private highlightNext(): void {
        const hasCreateOption = this.inputValue.trim() !== '' &&
            !this.options.some(opt => opt.label.toLowerCase() === this.inputValue.toLowerCase().trim());
        const maxIndex = this.filteredOptions.length + (hasCreateOption ? 1 : 0) - 1;

        if (this.highlightedIndex < maxIndex) {
            this.highlightedIndex++;
            this.updateHighlight();
            this.scrollToHighlighted();
        }
    }

    private highlightPrevious(): void {
        if (this.highlightedIndex > 0) {
            this.highlightedIndex--;
            this.updateHighlight();
            this.scrollToHighlighted();
        }
    }

    private updateHighlight(): void {
        const options = this.menuList.querySelectorAll('.vcs-option');
        options.forEach((opt, idx) => {
            opt.classList.toggle('vcs-highlighted', idx === this.highlightedIndex);
        });
    }

    private scrollToHighlighted(): void {
        const highlighted = this.menuList.querySelector('.vcs-highlighted') as HTMLElement;
        if (highlighted) {
            const menuRect = this.menuList.getBoundingClientRect();
            const optionRect = highlighted.getBoundingClientRect();

            if (optionRect.bottom > menuRect.bottom) {
                this.menuList.scrollTop += optionRect.bottom - menuRect.bottom;
            } else if (optionRect.top < menuRect.top) {
                this.menuList.scrollTop -= menuRect.top - optionRect.top;
            }
        }
    }

    private selectHighlighted(): void {
        if (this.highlightedIndex < 0) return;

        const hasCreateOption = this.inputValue.trim() !== '' &&
            !this.options.some(opt => opt.label.toLowerCase() === this.inputValue.toLowerCase().trim());

        if (this.highlightedIndex < this.filteredOptions.length) {
            // Select existing option
            this.selectOption(this.filteredOptions[this.highlightedIndex]);
        } else if (hasCreateOption && this.highlightedIndex === this.filteredOptions.length) {
            // Create new option
            this.createNewOption(this.inputValue.trim());
        }
    }

    private selectOption(option: SelectOption): void {
        this.selectedValue = option;
        this.onSelectionChange?.(option);
        this.closeMenu();
        this.updateDisplay();
    }

    private createNewOption(inputValue: string): void {
        const newOption: SelectOption = {
            value: inputValue.toLowerCase().replace(/\s+/g, '-'),
            label: inputValue
        };

        this.options.push(newOption);
        this.selectedValue = newOption;
        this.onSelectionChange?.(newOption);
        this.onCreateOption?.(inputValue);
        this.closeMenu();
        this.updateDisplay();
    }

    private clearSelection(): void {
        this.selectedValue = null;
        this.onSelectionChange?.(null);
        this.updateDisplay();
    }

    private updateDisplay(): void {
        const hasValue = this.selectedValue !== null;
        const hasInput = this.inputValue !== '';

        // Show/hide placeholder
        this.placeholder.style.display = (hasValue || hasInput) ? 'none' : 'block';

        // Show/hide selected value
        if (hasValue && !hasInput) {
            this.selectedDisplay.textContent = this.selectedValue!.label;
            this.selectedDisplay.style.display = 'block';
        } else {
            this.selectedDisplay.style.display = 'none';
        }

        // Show/hide clear button
        if (this.settings.isClearable && hasValue) {
            this.clearButton.style.display = 'flex';
        } else {
            this.clearButton.style.display = 'none';
        }
    }

    // Public methods for external control

    public getValue(): SelectOption | null {
        return this.selectedValue;
    }

    public setValue(option: SelectOption | null): void {
        this.selectedValue = option;
        this.updateDisplay();
    }

    public setOptions(options: SelectOption[]): void {
        this.options = [...options];
        this.filterOptions();
        if (this.isOpen) {
            this.renderMenuOptions();
        }
    }

    public updateSettings(settings: Partial<DropdownSettings>): void {
        this.settings = { ...this.settings, ...settings };
        this.placeholder.textContent = this.settings.placeholder;
        this.updateDisplay();
    }

    public focus(): void {
        this.input.focus();
    }

    public blur(): void {
        this.input.blur();
        this.closeMenu();
    }

    public destroy(): void {
        document.removeEventListener('mousedown', this.boundHandleDocumentClick);
        document.removeEventListener('keydown', this.boundHandleDocumentKeydown);
        this.container.innerHTML = '';
    }
}

export default VanillaCreatableSelect;
