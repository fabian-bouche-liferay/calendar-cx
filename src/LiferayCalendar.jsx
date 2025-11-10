import React, { useEffect, useState } from 'react';

import { fetchDatasetItems } from "./service/dataSetUtils";

import { Calendar, momentLocalizer } from 'react-big-calendar'
import moment from 'moment'

import EventModal from './modal/EventModal';

import {ClayModalProvider} from "@clayui/modal";

function LiferayCalendar(props) {

    const [myEventsList, setMyEventsList] = useState([]);
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(null);

    useEffect(() => {

        if (!props.apiBaseUrl) return;

        const handleFetch = async (_event, url) => {

            try {
                fetchDatasetItems(url, props.apiBaseUrl, props.fields).then(fetchedItems => {
                    console.log(fetchedItems);
                    setMyEventsList(fetchedItems.map(e => ({
                        ...e,
                        start: new Date(e.start),
                        end:   new Date(e.end),
                        url: "/web/devcon-flights/e/airport-delay-dpt/43276/" + e.id + "?p_p_state=pop_up"
                    })));
                });
            } catch (e) {
                console.error("handleFetch error:", e);
            }
        };

        const queueKey = "fetchContextContributorQueue";
        try {
            const stored = JSON.parse(sessionStorage.getItem(queueKey)) || {};
            console.log("stored");
            console.log(stored);
            console.log(props.apiBaseUrl);
            if (stored[props.apiBaseUrl]) {
                console.log(stored[props.apiBaseUrl]);
                handleFetch(null, stored[props.apiBaseUrl]);
            }
        } catch (e) {
            console.warn("Failed to read sessionStorage", e);
        }

        window.Liferay.on("fetch-context-contributor:request", handleFetch);
        return () => window.Liferay.detach("fetch-context-contributor:request", handleFetch);

    }, [props]);

    const localizer = momentLocalizer(moment);

    return (
        <>
            <ClayModalProvider>
                <Calendar
                    localizer={localizer}
                    events={myEventsList}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: 500 }}
                    onSelectEvent={(ev, e) => {
                        e?.preventDefault?.();
                        setSelected(ev);
                        setOpen(true);
                    }}              
                />

                <EventModal
                    open={open}
                    event={selected}
                    onClose={() => setOpen(false)}
                />            
            </ClayModalProvider>

        </>
    );

}

export default LiferayCalendar;