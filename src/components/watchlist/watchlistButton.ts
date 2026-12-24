import globalize from 'lib/globalize';
import toast from 'components/toast/toast';
import { isWatchlisted, toggleWatchlist } from 'utils/watchlist';

const SUPPORTED_TYPES = [ 'Movie', 'Series', 'BoxSet' ];

type WatchlistItem = {
    Id?: string | null
    Type?: string | null
};

const bindWatchlistButton = (page: HTMLElement, item: WatchlistItem) => {
    const button = page.querySelector<HTMLButtonElement>('.btnWatchlist');
    if (!button) return;

    if (!item.Id || !item.Type || !SUPPORTED_TYPES.includes(item.Type)) {
        button.classList.add('hide');
        return;
    }

    button.classList.remove('hide');

    const update = () => {
        const added = isWatchlisted(item.Id);
        const label = globalize.translate(added ? 'ButtonRemoveFromWatchlist' : 'ButtonAddToWatchlist');
        const icon = button.querySelector('.material-icons');

        button.title = label;
        button.setAttribute('aria-label', label);
        button.classList.toggle('watchlistButtonActive', added);

        if (icon) {
            icon.textContent = added ? 'bookmark' : 'bookmark_border';
        }
    };

    update();

    button.onclick = () => {
        const added = toggleWatchlist(item.Id);
        update();
        toast(globalize.translate(added ? 'AddedToWatchlist' : 'RemovedFromWatchlist'));
    };
};

export default {
    bindButton: bindWatchlistButton
};
