export interface SelectOption {
    readonly value: string;
    readonly label: string;
}

export interface VisualData {
    options: SelectOption[];
    selectedValues: SelectOption[];
}

export interface VisualSettings {
    isMulti: boolean;
    placeholder: string;
    isClearable: boolean;
    isSearchable: boolean;
}
