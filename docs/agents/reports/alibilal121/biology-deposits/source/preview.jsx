import React from 'react';
import {createRoot} from 'react-dom/client';
import LessonLayoutRenderer from '@erydu/layout-renderer';
import {renderRichText} from '@erydu/richtext';
// Core blocks use the same markup as the learner's SingleBlock renderer.
function renderBlock(b){
 if(b.type==='paragraph')return <p className="my-3 whitespace-pre-wrap text-base leading-relaxed text-zinc-800">{renderRichText(b.content?.[0]?.text||'')}</p>;
 if(b.type==='custom.callout')return <div className="my-4 rounded-xl border p-4 text-sm leading-relaxed">{renderRichText(b.props.text)}</div>;
 throw new Error('Unexpected block type: '+b.type);
}
const lesson=window.LESSON;
createRoot(document.getElementById('app')).render(<LessonLayoutRenderer html={lesson.layout.html} css={lesson.layout.css} blocks={lesson.blocks} renderBlock={renderBlock}/>);
