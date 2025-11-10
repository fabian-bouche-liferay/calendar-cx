import React from 'react';
import { createRoot } from 'react-dom/client'; // Correct React 18 import

import LiferayCalendar from './LiferayCalendar';

import 'react-big-calendar/lib/css/react-big-calendar.css';

class LiferayCalendarWebComponent extends HTMLElement {

        constructor() {
        super();
        this._reactRoot = null;
        this._rootInstance = null;
    }

    connectedCallback() {
        if (!this.querySelector('.react-root')) {
            const reactRoot = document.createElement('div');
            reactRoot.className = 'react-root';
            this.appendChild(reactRoot);
        }

        this._renderReact();
    }

    disconnectedCallback() {
        if (this._rootInstance) {
            this._rootInstance.unmount();
            this._rootInstance = null;
        }
    }

    _renderReact() {

        const reactRoot = this.querySelector('.react-root');
        if (reactRoot) {
            if (!this._rootInstance) {
                this._rootInstance = createRoot(reactRoot);
            }

            const apiBaseUrl = this.getAttribute("api-base-url");

            const fields = [
                {
                    name: this.getAttribute("start-date"),
                    mapping: "start"
                },
                {
                    name: this.getAttribute("end-date"),
                    mapping: "end"
                },
                {
                    name: this.getAttribute("title"),
                    mapping: "title"
                },
                {
                    name: this.getAttribute("id"),
                    mapping: "id"
                }
            ]

            this._rootInstance.render(
                <LiferayCalendar
                    fields={fields}
                    apiBaseUrl={apiBaseUrl} 
                />
            );
        }

    }

}

const LIFERAY_CALENDAR_ELEMENT_ID = 'liferay-calendar';

if (!customElements.get(LIFERAY_CALENDAR_ELEMENT_ID)) {
    customElements.define(LIFERAY_CALENDAR_ELEMENT_ID, LiferayCalendarWebComponent);
}
