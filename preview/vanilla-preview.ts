import { VanillaCreatableSelect } from '../src/components/VanillaCreatableSelect';
import { SelectOption, VisualSettings } from '../src/types';

// Sample data for preview
const sampleOptions: SelectOption[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'angular', label: 'Angular' },
    { value: 'svelte', label: 'Svelte' },
    { value: 'nextjs', label: 'Next.js' },
    { value: 'nuxt', label: 'Nuxt' },
    { value: 'remix', label: 'Remix' },
    { value: 'astro', label: 'Astro' },
    { value: 'solid', label: 'SolidJS' },
    { value: 'qwik', label: 'Qwik' },
    { value: 'preact', label: 'Preact' },
    { value: 'lit', label: 'Lit' }
];

// State for tracking
let currentSelection: SelectOption | null = null;
let createdOptions: string[] = [];

// Settings
let settings: VisualSettings = {
    isMulti: false, // Single select mode
    placeholder: 'Select or create an option...',
    isClearable: true,
    isSearchable: true
};

// Initialize the dropdown when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('vanilla-dropdown');
    if (!container) return;

    const dropdown = new VanillaCreatableSelect({
        container,
        options: sampleOptions,
        selectedValue: null,
        settings,
        onSelectionChange: (selected) => {
            currentSelection = selected;
            updateStateDisplay();
            console.log('Selection changed:', selected);
        },
        onCreateOption: (inputValue) => {
            createdOptions.push(inputValue);
            updateStateDisplay();
            console.log('New option created:', inputValue);
        }
    });

    // Setup controls
    setupControls(dropdown);
    updateStateDisplay();
});

function setupControls(dropdown: VanillaCreatableSelect): void {
    // Clearable toggle
    const clearableCheckbox = document.getElementById('clearable-toggle') as HTMLInputElement;
    if (clearableCheckbox) {
        clearableCheckbox.checked = settings.isClearable;
        clearableCheckbox.addEventListener('change', () => {
            settings.isClearable = clearableCheckbox.checked;
            dropdown.updateSettings({ isClearable: settings.isClearable });
        });
    }

    // Placeholder input
    const placeholderInput = document.getElementById('placeholder-input') as HTMLInputElement;
    if (placeholderInput) {
        placeholderInput.value = settings.placeholder;
        placeholderInput.addEventListener('input', () => {
            settings.placeholder = placeholderInput.value;
            dropdown.updateSettings({ placeholder: settings.placeholder });
        });
    }

    // Clear selection button
    const clearButton = document.getElementById('clear-selection');
    if (clearButton) {
        clearButton.addEventListener('click', () => {
            dropdown.setValue(null);
            currentSelection = null;
            updateStateDisplay();
        });
    }

    // Focus button
    const focusButton = document.getElementById('focus-dropdown');
    if (focusButton) {
        focusButton.addEventListener('click', () => {
            dropdown.focus();
        });
    }

    // Set value programmatically
    const setValueButton = document.getElementById('set-value');
    if (setValueButton) {
        setValueButton.addEventListener('click', () => {
            const option = sampleOptions[Math.floor(Math.random() * sampleOptions.length)];
            dropdown.setValue(option);
            currentSelection = option;
            updateStateDisplay();
        });
    }
}

function updateStateDisplay(): void {
    const selectedDisplay = document.getElementById('selected-value');
    const createdDisplay = document.getElementById('created-options');

    if (selectedDisplay) {
        selectedDisplay.textContent = currentSelection
            ? `${currentSelection.label} (value: ${currentSelection.value})`
            : 'None';
    }

    if (createdDisplay) {
        createdDisplay.textContent = createdOptions.length > 0
            ? createdOptions.join(', ')
            : 'None';
    }
}
