'use client';

import React from 'react';
import { getPlatformShortLabel, platformOfChannel, type ChannelItem, type ContentItem, type PlatformKey } from '@/src/lib/content-logic';
import { MenuSelect } from './MenuSelect';
import { PlatformIcon } from './PlatformIcon';

/** The mark a channel wears in a menu: its saved platform, or the one its posts use. */
export function channelMenuPlatform(channel: ChannelItem, posts: ContentItem[], channels: ChannelItem[]): PlatformKey {
  return platformOfChannel(channel, posts, channels) ?? channel.platform ?? 'other';
}

/**
 * Picks one channel. Options are keyed by id, so two channels with the same name stay separate,
 * and each row shows that channel's platform.
 */
export function ChannelSelect({
  id,
  channels,
  posts = [],
  channelId,
  channelName,
  onChange,
  emptyLabel = 'No channel',
  disabled = false,
}: {
  id?: string;
  channels: ChannelItem[];
  posts?: ContentItem[];
  channelId: number | null;
  channelName: string;
  onChange: (channelId: number | null, channelName: string) => void;
  emptyLabel?: string;
  disabled?: boolean;
}) {
  const nameCount = (name: string) => channels.filter((c) => c.name.trim().toLowerCase() === name.trim().toLowerCase()).length;
  const known = channelId != null && channels.some((c) => c.id === channelId);
  const options = [
    { value: '', label: emptyLabel },
    ...(!known && channelName.trim()
      ? [{ value: `name:${channelName}`, label: channelName, ariaLabel: channelName }]
      : []),
    ...channels.map((channel) => {
      const platform = channelMenuPlatform(channel, posts, channels);
      const mark = getPlatformShortLabel(platform);
      const shared = nameCount(channel.name) > 1;
      return {
        value: String(channel.id),
        label: shared ? `${channel.name} · ${mark}` : channel.name,
        ariaLabel: `${channel.name}, ${mark}`,
        icon: <PlatformIcon platform={platform} size={16} colored />,
      };
    }),
  ];
  const value = known ? String(channelId) : channelName.trim() ? `name:${channelName}` : '';

  return (
    <MenuSelect
      id={id}
      value={value}
      ariaLabel="Channel"
      disabled={disabled}
      sizeClass="h-11"
      options={options}
      onChange={(next) => {
        if (!next) {
          onChange(null, '');
          return;
        }
        if (next.startsWith('name:')) {
          onChange(null, next.slice('name:'.length));
          return;
        }
        const channel = channels.find((c) => String(c.id) === next);
        if (channel) onChange(channel.id, channel.name);
      }}
    />
  );
}
