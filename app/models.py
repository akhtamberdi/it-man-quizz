from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class SourcedText(StrictModel):
    text: str = Field(min_length=1)
    source: str = Field(min_length=1)


class NoteSection(StrictModel):
    title: str = Field(min_length=1)
    source: str = Field(min_length=1)
    body: str = Field(min_length=1)


class WorkedExample(StrictModel):
    title: str = Field(min_length=1)
    source: str = Field(min_length=1)
    problem: str = Field(min_length=1)
    steps: list[str] = Field(min_length=1)
    answer: str = Field(min_length=1)


class ConfusingPair(StrictModel):
    first: str = Field(min_length=1)
    second: str = Field(min_length=1)
    difference: str = Field(min_length=1)
    source: str = Field(min_length=1)


class ExplainPrompt(StrictModel):
    prompt: str = Field(min_length=1)
    model_answer: str = Field(min_length=1)
    source: str = Field(min_length=1)


class StudyGuide(StrictModel):
    lecture_id: str = Field(min_length=1)
    module: str = Field(min_length=2)
    week: str = Field(min_length=1)
    summary_60s: str = Field(min_length=1)
    summary_source: str = Field(min_length=1)
    concepts_source: str = Field(min_length=1)
    notes: list[NoteSection] = Field(min_length=1)
    must_memorize: list[SourcedText] = Field(min_length=1)
    worked_examples: list[WorkedExample] = Field(min_length=1)
    confusing_pairs: list[ConfusingPair] = Field(min_length=1)
    exam_traps: list[SourcedText] = Field(min_length=1)
    explain_prompts: list[ExplainPrompt] = Field(min_length=1)
