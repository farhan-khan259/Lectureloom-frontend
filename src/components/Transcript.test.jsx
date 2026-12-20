import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import Transcript, { activeSegment } from './Transcript';
const segments = [{
  start: 0,
  end: 5,
  text: 'A process is a running program.'
}, {
  start: 5,
  end: 10,
  text: 'Scheduling assigns CPU time.'
}];
afterEach(cleanup);
describe('Synchronized transcript', () => {
  it('selects the active segment at exact boundaries and handles gaps', () => {
    expect(activeSegment(segments, 0)).toBe(0);
    expect(activeSegment(segments, 5)).toBe(1);
    expect(activeSegment(segments, 10)).toBe(-1);
  });
  it('seeks to the actual source timestamp and filters content', () => {
    const seek = vi.fn();
    render(<Transcript segments={segments} currentTime={0} seek={seek} defaultAutoScroll={false} />);
    fireEvent.click(screen.getByRole('button', {
      name: /Seek to 00:05/
    }));
    expect(seek).toHaveBeenCalledWith(5);
    fireEvent.change(screen.getByRole('textbox', {
      name: 'Search transcript'
    }), {
      target: {
        value: 'CPU'
      }
    });
    expect(screen.queryByText('A process is a running program.')).toBeNull();
    expect(screen.getByText('Scheduling assigns CPU time.')).toBeTruthy();
  });
});
