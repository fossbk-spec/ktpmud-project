-- HFCARE: initialize an empty PostgreSQL 16+ database for the submission.
-- Contains the complete schema, the published v2.1 form and synthetic account placeholders.
BEGIN;

--
-- PostgreSQL database dump
--



SET LOCAL statement_timeout = 0;
SET LOCAL lock_timeout = 0;
SET LOCAL idle_in_transaction_session_timeout = 0;
SET LOCAL client_encoding = 'UTF8';
SET LOCAL standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', true);
SET LOCAL check_function_bodies = false;
SET LOCAL xmloption = content;
SET LOCAL client_min_messages = warning;
SET LOCAL row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: audit_action; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.audit_action AS ENUM (
    'login',
    'logout',
    'login_failed',
    'user_create',
    'user_update',
    'form_version_create',
    'form_version_update',
    'form_version_publish',
    'patient_create',
    'visit_confirm',
    'ai_input_export',
    'care_assignment_add',
    'care_assignment_revoke',
    'visit_create',
    'visit_submit',
    'visit_claim',
    'visit_withdraw',
    'patient_update',
    'password_reset_request',
    'password_reset_resolve',
    'password_reset_reject',
    'patient_record_request_create',
    'patient_record_request_cancel',
    'patient_record_request_approve',
    'patient_record_request_reject',
    'patient_record_status_change',
    'workflow_fields_saved',
    'workflow_run',
    'workflow_decision',
    'workflow_confirmation',
    'workflow_invalidated',
    'workflow_finished'
);


--
-- Name: bp_position; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.bp_position AS ENUM (
    'supine',
    'sitting',
    'standing'
);


--
-- Name: field_data_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.field_data_type AS ENUM (
    'number',
    'integer',
    'text',
    'boolean',
    'date',
    'single_choice',
    'multi_choice',
    'object'
);


--
-- Name: field_scope_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.field_scope_status AS ENUM (
    'mvp',
    'can_xac_nhan'
);


--
-- Name: form_version_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.form_version_status AS ENUM (
    'draft',
    'published',
    'retired'
);


--
-- Name: readiness_tier; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.readiness_tier AS ENUM (
    'patient_created',
    'draft_saved',
    'confirmed',
    'ai_ready'
);


--
-- Name: section_code; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.section_code AS ENUM (
    'sinh_ton',
    'trieu_chung_kham',
    'chan_doan_nguy_co',
    'thuoc',
    'hanh_chinh',
    'trieu_chung_dien_bien',
    'sinh_ton_kham',
    'benh_su_dong_mac',
    'thuoc_di_ung',
    'can_lam_sang',
    'lao_khoa',
    'ghi_chu'
);


--
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_role AS ENUM (
    'doctor',
    'admin',
    'pharmacist',
    'nurse'
);


--
-- Name: value_state; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.value_state AS ENUM (
    'answered',
    'unknown'
);


--
-- Name: visit_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.visit_status AS ENUM (
    'draft',
    'confirmed',
    'intake',
    'waiting',
    'in_progress'
);


--
-- Name: fn_append_only_immutable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_append_only_immutable() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'Table % is append-only; % is forbidden', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'check_violation';
END;
$$;


--
-- Name: fn_audit_log_no_clinical_data(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_audit_log_no_clinical_data() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.detail ?| ARRAY[
    'values', 'visit_values', 'orthostatic_bp', 'medications',
    'allergies', 'lab_results', 'clinical_note', 'snapshot_data',
    'password', 'password_hash'
  ] THEN
    RAISE EXCEPTION 'audit_log.detail must never store clinical payload or credentials (Contract K8)'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: fn_bump_row_version(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_bump_row_version() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.row_version < OLD.row_version THEN
    RAISE EXCEPTION 'row_version cannot decrease (% -> %)', OLD.row_version, NEW.row_version
      USING ERRCODE = 'check_violation';
  END IF;
  IF NEW.row_version = OLD.row_version THEN
    NEW.row_version := OLD.row_version + 1;
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: fn_form_structure_immutable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_form_structure_immutable() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_version_id uuid;
  v_status text;
  v_has_visits boolean;
BEGIN
  v_version_id := COALESCE(NEW.form_version_id, OLD.form_version_id);
  SELECT status::text INTO v_status FROM form_version WHERE id = v_version_id;
  IF TG_OP = 'DELETE' AND v_status IS NULL THEN
    RETURN OLD;
  END IF;
  IF v_status IS NULL THEN
    RAISE EXCEPTION 'Referenced form_version % does not exist', v_version_id
      USING ERRCODE = 'foreign_key_violation';
  END IF;
  IF v_status <> 'draft' THEN
    RAISE EXCEPTION 'Cannot modify structure of form_version % (status=%)', v_version_id, v_status
      USING ERRCODE = 'check_violation';
  END IF;
  SELECT EXISTS (SELECT 1 FROM visit WHERE form_version_id = v_version_id) INTO v_has_visits;
  IF v_has_visits THEN
    RAISE EXCEPTION 'Cannot modify structure of form_version % already referenced by visits', v_version_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;


--
-- Name: fn_form_version_immutable(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_form_version_immutable() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_has_visits boolean;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status <> 'draft' THEN
      RAISE EXCEPTION 'Cannot delete non-draft form_version % (status=%)', OLD.id, OLD.status
        USING ERRCODE = 'check_violation';
    END IF;
    SELECT EXISTS (SELECT 1 FROM visit WHERE form_version_id = OLD.id) INTO v_has_visits;
    IF v_has_visits THEN
      RAISE EXCEPTION 'Cannot delete form_version % already referenced by visit', OLD.id
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status = 'retired' THEN
    RAISE EXCEPTION 'Retired form_version % is immutable', OLD.id
      USING ERRCODE = 'check_violation';
  END IF;

  IF OLD.status = 'published' THEN
    IF NEW.status = 'retired'
       AND NEW.form_template_id = OLD.form_template_id
       AND NEW.version_no = OLD.version_no
       AND NEW.version_label = OLD.version_label
       AND NEW.based_on_version_id IS NOT DISTINCT FROM OLD.based_on_version_id
       AND NEW.change_note IS NOT DISTINCT FROM OLD.change_note
       AND NEW.definition_overrides IS NOT DISTINCT FROM OLD.definition_overrides
       AND NEW.created_by = OLD.created_by
       AND NEW.created_at = OLD.created_at
       AND NEW.published_at = OLD.published_at
       AND NEW.published_by = OLD.published_by
    THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Published form_version % is immutable; only transition published -> retired is permitted', OLD.id
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT EXISTS (SELECT 1 FROM visit WHERE form_version_id = OLD.id) INTO v_has_visits;
  IF v_has_visits THEN
    RAISE EXCEPTION 'Form version % already used by visits cannot be modified', OLD.id
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.status = 'published' THEN
    IF NOT EXISTS (SELECT 1 FROM form_section WHERE form_version_id = NEW.id) THEN
      RAISE EXCEPTION 'Cannot publish form_version % without form_section rows', NEW.id
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;


--
-- Name: fn_patient_immutable_code(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_patient_immutable_code() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF NEW.patient_code IS DISTINCT FROM OLD.patient_code THEN
    RAISE EXCEPTION 'patient_code (%) is immutable and cannot be modified', OLD.patient_code
      USING ERRCODE = 'check_violation';
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;


--
-- Name: fn_set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;


--
-- Name: fn_visit_child_confirmed_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_child_confirmed_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_visit_id uuid;
  v_status text;
BEGIN
  v_visit_id := COALESCE(NEW.visit_id, OLD.visit_id);
  SELECT status::text INTO v_status FROM visit WHERE id = v_visit_id;
  IF v_status = 'confirmed' THEN
    RAISE EXCEPTION 'Cannot modify child records of confirmed visit %', v_visit_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;


--
-- Name: fn_visit_lab_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_lab_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_visit_id uuid;
  v_status text;
  v_storage_level varchar(24);
BEGIN
  v_visit_id := COALESCE(NEW.visit_id, OLD.visit_id);
  SELECT status::text INTO v_status FROM visit WHERE id = v_visit_id;
  IF v_status = 'confirmed' THEN
    RAISE EXCEPTION 'Cannot modify visit_lab_result of confirmed visit %', v_visit_id
      USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  SELECT storage_level INTO v_storage_level FROM field_definition WHERE code = NEW.lab_code;
  IF v_storage_level IS DISTINCT FROM 'lab_result' THEN
    RAISE EXCEPTION 'lab_code % must map to a field_definition with storage_level=lab_result', NEW.lab_code
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: fn_visit_lifecycle_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_lifecycle_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE v_form_status text;
BEGIN
  IF TG_OP='INSERT' THEN
    SELECT status::text INTO v_form_status FROM form_version WHERE id=NEW.form_version_id;
    IF v_form_status IS DISTINCT FROM 'published' THEN
      RAISE EXCEPTION 'Visit must bind to a published form_version' USING ERRCODE='check_violation';
    END IF;
    RETURN NEW;
  ELSIF TG_OP='DELETE' THEN
    IF OLD.status='confirmed' THEN
      RAISE EXCEPTION 'Confirmed visit cannot be deleted' USING ERRCODE='check_violation';
    END IF;
    RETURN OLD;
  END IF;
  IF OLD.status='confirmed' THEN
    -- Migration may fill ownership only; it may not alter the clinical record.
    IF current_setting('app.v2_ownership_backfill',true)='1'
       AND OLD.assigned_doctor_id IS NULL
       AND (to_jsonb(NEW)-'assigned_doctor_id'-'claimed_at') =
           (to_jsonb(OLD)-'assigned_doctor_id'-'claimed_at') THEN
      RETURN NEW;
    END IF;
    IF NEW.status IN ('draft','in_progress')
       AND current_setting('app.allow_visit_amendment',true)='1'
       AND NEW.confirmed_at IS NULL AND NEW.confirmed_by IS NULL AND NEW.confirm_note IS NULL
       AND NEW.current_revision_no=OLD.current_revision_no+1 AND NEW.row_version=OLD.row_version+1
       AND NEW.visit_date IS NOT DISTINCT FROM OLD.visit_date
       AND NEW.visit_type IS NOT DISTINCT FROM OLD.visit_type
       AND NEW.chief_complaint IS NOT DISTINCT FROM OLD.chief_complaint
       AND NEW.clinical_note IS NOT DISTINCT FROM OLD.clinical_note
       AND NEW.info_source IS NOT DISTINCT FROM OLD.info_source
       AND NEW.assigned_doctor_id IS NOT DISTINCT FROM OLD.assigned_doctor_id THEN
      NEW.updated_at:=now(); RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Confirmed visit is read-only; create a visit_revision' USING ERRCODE='check_violation';
  END IF;
  IF NEW.patient_id IS DISTINCT FROM OLD.patient_id OR NEW.form_version_id IS DISTINCT FROM OLD.form_version_id
     OR NEW.visit_code IS DISTINCT FROM OLD.visit_code OR NEW.created_by IS DISTINCT FROM OLD.created_by
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Immutable visit header columns cannot be altered' USING ERRCODE='check_violation';
  END IF;
  NEW.updated_at:=now(); RETURN NEW;
END $$;


--
-- Name: fn_visit_value_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_value_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $_$
DECLARE
  v_visit_status text;
  v_form_version_id uuid;
  v_form_contract text;
  v_form_is_v2 boolean;
  v_data_type text;
  v_min_val numeric;
  v_max_val numeric;
  v_storage_level varchar(24);
  v_in_form boolean;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT status::text INTO v_visit_status FROM visit WHERE id = OLD.visit_id;
    IF v_visit_status = 'confirmed' THEN
      RAISE EXCEPTION 'Cannot delete visit_value of confirmed visit %', OLD.visit_id
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN OLD;
  END IF;

  SELECT v.status::text, fv.id,
         CASE
           WHEN fv.definition_overrides->>'_formContract' IN ('legacy', 'v1.2', 'v2')
             THEN fv.definition_overrides->>'_formContract'
           WHEN fv.version_label = 'v1.2' THEN 'v1.2'
           WHEN fv.version_label ~ '^v2[.][0-9]+$' THEN 'v2'
           ELSE 'legacy'
         END
  INTO v_visit_status, v_form_version_id, v_form_contract
  FROM visit v JOIN form_version fv ON fv.id = v.form_version_id WHERE v.id = NEW.visit_id;
  v_form_is_v2 := v_form_contract IS NOT DISTINCT FROM 'v2';

  IF v_visit_status = 'confirmed' THEN
    RAISE EXCEPTION 'Cannot modify visit_value of confirmed visit %', NEW.visit_id
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM form_field
    WHERE form_version_id = v_form_version_id
      AND field_definition_id = NEW.field_definition_id
  ) INTO v_in_form;

  IF NOT v_in_form AND NOT (
    v_form_contract IS NOT DISTINCT FROM 'v1.2'
    AND EXISTS (
      SELECT 1 FROM field_definition
      WHERE id = NEW.field_definition_id AND code IN ('diagnoses', 'medications', 'allergies')
    )
  ) THEN
    RAISE EXCEPTION 'Field % is not registered in visit form_version %', NEW.field_definition_id, v_form_version_id
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT data_type::text, min_value, max_value, storage_level
  INTO v_data_type, v_min_val, v_max_val, v_storage_level
  FROM field_definition
  WHERE id = NEW.field_definition_id;

  IF EXISTS(SELECT 1 FROM field_definition WHERE id=NEW.field_definition_id AND code='di_ung_thuoc_can_quang') THEN
    SELECT COALESCE(definition_overrides->'di_ung_thuoc_can_quang'->>'storageLevel', v_storage_level)
    INTO v_storage_level FROM form_version WHERE id=v_form_version_id;
  END IF;

  -- Resolve storage/type from the pinned form, never mutate shared v1.x definitions.
  IF v_form_is_v2 THEN
    SELECT COALESCE(definition_overrides->fd.code->>'storageLevel',v_storage_level),
           COALESCE(definition_overrides->fd.code->>'dataType',v_data_type)
      INTO v_storage_level,v_data_type FROM form_version fv CROSS JOIN field_definition fd
      WHERE fv.id=v_form_version_id AND fd.id=NEW.field_definition_id;
  END IF;

  IF NEW.answer IS NOT NULL THEN
    IF NOT (v_form_contract IS NOT DISTINCT FROM 'v1.2' OR v_form_is_v2)
       OR (v_data_type = 'text' AND NOT v_form_is_v2)
       OR jsonb_typeof(NEW.answer) <> 'object'
       OR NEW.answer->>'value_state' IS DISTINCT FROM NEW.value_state::text
       OR NOT (NEW.answer ? 'value')
       OR num_nonnulls(NEW.value_num,NEW.value_text,NEW.value_bool,NEW.value_date,NEW.field_option_id,NEW.unit)<>0
       OR (NEW.value_state='unknown' AND NEW.answer->'value'<>'null'::jsonb)
    THEN RAISE EXCEPTION 'Invalid structured visit answer' USING ERRCODE='check_violation'; END IF;
    RETURN NEW;
  END IF;

  IF NEW.value_state='unknown' AND NEW.unknown_reason IS NOT NULL
     AND EXISTS(SELECT 1 FROM field_definition WHERE id=NEW.field_definition_id AND code IN ('huyet_ap_tam_thu','huyet_ap_tam_truong'))
     AND num_nonnulls(NEW.value_num,NEW.value_text,NEW.value_bool,NEW.value_date,NEW.field_option_id,NEW.unit)=0 THEN
    RETURN NEW;
  END IF;

  IF v_storage_level IN ('orthostatic_bp', 'medication', 'allergy', 'lab_result', 'patient') THEN
    RAISE EXCEPTION 'Field % uses storage_level=% and cannot be stored in visit_value', NEW.field_definition_id, v_storage_level
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.value_state = 'unknown' THEN
    IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 0
       OR NEW.unit IS NOT NULL
    THEN
      RAISE EXCEPTION 'When value_state=unknown, all value columns and unit must be NULL'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF v_data_type = 'multi_choice' THEN
    IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 0 THEN
      RAISE EXCEPTION 'multi_choice visit_value must store options in visit_value_option with NULL scalar columns'
        USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
  END IF;

  IF num_nonnulls(NEW.value_num, NEW.value_text, NEW.value_bool, NEW.value_date, NEW.field_option_id) <> 1 THEN
    RAISE EXCEPTION 'When value_state=answered for %, exactly one scalar value column must be non-NULL', v_data_type
      USING ERRCODE = 'check_violation';
  END IF;

  IF v_data_type = 'number' THEN
    IF NEW.value_num IS NULL THEN
      RAISE EXCEPTION 'data_type=number requires value_num' USING ERRCODE = 'check_violation';
    END IF;
    IF v_min_val IS NOT NULL AND NEW.value_num < v_min_val THEN
      RAISE EXCEPTION 'value_num % < min_value %', NEW.value_num, v_min_val USING ERRCODE = 'check_violation';
    END IF;
    IF v_max_val IS NOT NULL AND NEW.value_num > v_max_val THEN
      RAISE EXCEPTION 'value_num % > max_value %', NEW.value_num, v_max_val USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'integer' THEN
    IF NEW.value_num IS NULL OR NEW.value_num <> trunc(NEW.value_num) THEN
      RAISE EXCEPTION 'data_type=integer requires integer value_num' USING ERRCODE = 'check_violation';
    END IF;
    IF v_min_val IS NOT NULL AND NEW.value_num < v_min_val THEN
      RAISE EXCEPTION 'value_num % < min_value %', NEW.value_num, v_min_val USING ERRCODE = 'check_violation';
    END IF;
    IF v_max_val IS NOT NULL AND NEW.value_num > v_max_val THEN
      RAISE EXCEPTION 'value_num % > max_value %', NEW.value_num, v_max_val USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'text' THEN
    IF NEW.value_text IS NULL OR length(trim(NEW.value_text)) = 0 THEN
      RAISE EXCEPTION 'data_type=text requires non-empty value_text' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'boolean' THEN
    IF NEW.value_bool IS NULL THEN
      RAISE EXCEPTION 'data_type=boolean requires value_bool' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'date' THEN
    IF NEW.value_date IS NULL THEN
      RAISE EXCEPTION 'data_type=date requires value_date' USING ERRCODE = 'check_violation';
    END IF;
  ELSIF v_data_type = 'single_choice' THEN
    IF NEW.field_option_id IS NULL THEN
      RAISE EXCEPTION 'data_type=single_choice requires field_option_id' USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  RETURN NEW;
END;
$_$;


--
-- Name: fn_visit_value_multichoice_deferred(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_value_multichoice_deferred() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_data_type text;
  v_opt_count integer;
BEGIN
  SELECT data_type::text INTO v_data_type FROM field_definition WHERE id = NEW.field_definition_id;
  IF v_data_type = 'multi_choice' AND NEW.value_state = 'answered' THEN
    SELECT count(*) INTO v_opt_count
    FROM visit_value_option
    WHERE visit_id = NEW.visit_id AND field_definition_id = NEW.field_definition_id;
    IF v_opt_count = 0 THEN
      RAISE EXCEPTION 'multi_choice answered visit_value (visit=%, field=%) requires at least one visit_value_option row', NEW.visit_id, NEW.field_definition_id
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NULL;
END;
$$;


--
-- Name: fn_visit_value_option_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_visit_value_option_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_visit_id uuid;
  v_field_id uuid;
  v_visit_status text;
  v_val_state text;
  v_data_type text;
BEGIN
  v_visit_id := COALESCE(NEW.visit_id, OLD.visit_id);
  v_field_id := COALESCE(NEW.field_definition_id, OLD.field_definition_id);
  SELECT status::text INTO v_visit_status FROM visit WHERE id = v_visit_id;
  IF v_visit_status = 'confirmed' THEN
    RAISE EXCEPTION 'Cannot modify visit_value_option of confirmed visit %', v_visit_id
      USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  SELECT data_type::text INTO v_data_type FROM field_definition WHERE id = v_field_id;
  IF v_data_type <> 'multi_choice' THEN
    RAISE EXCEPTION 'visit_value_option only allows fields with data_type=multi_choice (got %)', v_data_type
      USING ERRCODE = 'check_violation';
  END IF;
  SELECT value_state::text INTO v_val_state FROM visit_value
  WHERE visit_id = v_visit_id AND field_definition_id = v_field_id;
  IF v_val_state IS DISTINCT FROM 'answered' THEN
    RAISE EXCEPTION 'visit_value_option requires parent visit_value.value_state=answered'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;


--
-- Name: fn_workflow_history_guard(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.fn_workflow_history_guard() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Workflow history is immutable' USING ERRCODE='check_violation'; END IF;
    IF TG_TABLE_NAME='ai_module_run' THEN
        IF OLD.status <> 'running' OR NEW.status='running'
           OR (to_jsonb(NEW)-ARRAY['status','output','error','finished_at']) IS DISTINCT FROM
              (to_jsonb(OLD)-ARRAY['status','output','error','finished_at']) THEN
            RAISE EXCEPTION 'Finished workflow run is immutable' USING ERRCODE='check_violation';
        END IF;
    ELSIF OLD.superseded_at IS NOT NULL OR NEW.superseded_at IS NULL
       OR (to_jsonb(NEW)-'superseded_at') IS DISTINCT FROM (to_jsonb(OLD)-'superseded_at') THEN
        RAISE EXCEPTION 'Workflow decision history is immutable' USING ERRCODE='check_violation';
    END IF;
    RETURN NEW;
END $$;


SET LOCAL default_tablespace = '';

SET LOCAL default_table_access_method = heap;

--
-- Name: ai_module_confirmation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_module_confirmation (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    output_ref uuid NOT NULL,
    alert_id text NOT NULL,
    decision text NOT NULL,
    reason text,
    actor uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    superseded_at timestamp with time zone,
    CONSTRAINT ai_module_confirmation_decision_check CHECK ((decision = ANY (ARRAY['Đồng ý'::text, 'Không đồng ý'::text]))),
    CONSTRAINT ai_module_confirmation_reason_check CHECK (((reason IS NULL) OR (length(btrim(reason)) > 0)))
);


--
-- Name: ai_module_decision; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_module_decision (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    module text NOT NULL,
    source text NOT NULL,
    run_id uuid,
    effective_output jsonb NOT NULL,
    selected_prescription jsonb,
    manual_reason text,
    input_hash text NOT NULL,
    upstream_decision_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    decided_by uuid NOT NULL,
    decided_at timestamp with time zone DEFAULT now() NOT NULL,
    superseded_at timestamp with time zone,
    contract_version text DEFAULT 'hf-workflow/1.0'::text NOT NULL,
    unselected_reasons jsonb DEFAULT '[]'::jsonb NOT NULL,
    CONSTRAINT ai_module_decision_check CHECK ((((source = 'ai'::text) AND (run_id IS NOT NULL) AND (manual_reason IS NULL)) OR ((source = 'manual'::text) AND (run_id IS NULL) AND (length(btrim(manual_reason)) > 0)))),
    CONSTRAINT ai_module_decision_check1 CHECK (((module = 'm3'::text) = (selected_prescription IS NOT NULL))),
    CONSTRAINT ai_module_decision_module_check CHECK ((module = ANY (ARRAY['m1'::text, 'm2'::text, 'm3'::text, 'm4'::text]))),
    CONSTRAINT ai_module_decision_source_check CHECK ((source = ANY (ARRAY['ai'::text, 'manual'::text])))
);


--
-- Name: ai_module_run; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_module_run (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    module text NOT NULL,
    attempt integer NOT NULL,
    status text NOT NULL,
    form_version_id uuid NOT NULL,
    visit_revision_no integer NOT NULL,
    input_snapshot jsonb NOT NULL,
    engine_context jsonb DEFAULT '{}'::jsonb NOT NULL,
    input_hash text NOT NULL,
    upstream_decision_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    output jsonb,
    error jsonb,
    engine text NOT NULL,
    rules_version text NOT NULL,
    contract_version text DEFAULT 'hf-workflow/1.0'::text NOT NULL,
    mapping_version text DEFAULT 'hf-map/1.1-test'::text NOT NULL,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    finished_at timestamp with time zone,
    run_by uuid NOT NULL,
    CONSTRAINT ai_module_run_attempt_check CHECK ((attempt > 0)),
    CONSTRAINT ai_module_run_check CHECK ((((status = 'running'::text) AND (output IS NULL) AND (error IS NULL) AND (finished_at IS NULL)) OR ((status = 'succeeded'::text) AND (output IS NOT NULL) AND (error IS NULL) AND (finished_at IS NOT NULL)) OR ((status = 'failed'::text) AND (output IS NULL) AND (error IS NOT NULL) AND (finished_at IS NOT NULL)))),
    CONSTRAINT ai_module_run_engine_check CHECK ((engine = 'mock-rules'::text)),
    CONSTRAINT ai_module_run_input_hash_check CHECK ((input_hash ~ '^sha256:[0-9a-f]{64}$'::text)),
    CONSTRAINT ai_module_run_module_check CHECK ((module = ANY (ARRAY['m1'::text, 'm2'::text, 'm3'::text, 'm4'::text]))),
    CONSTRAINT ai_module_run_status_check CHECK ((status = ANY (ARRAY['running'::text, 'succeeded'::text, 'failed'::text])))
);


--
-- Name: ai_workflow; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_workflow (
    visit_id uuid NOT NULL,
    row_version integer DEFAULT 1 NOT NULL,
    fields jsonb DEFAULT '{}'::jsonb NOT NULL,
    observations jsonb DEFAULT '[]'::jsonb NOT NULL,
    recent_test_evidence jsonb DEFAULT '{}'::jsonb NOT NULL,
    module_meta jsonb DEFAULT '{}'::jsonb NOT NULL,
    source_hash text,
    source_fields jsonb DEFAULT '{}'::jsonb NOT NULL,
    source_revision_no integer DEFAULT 1 NOT NULL,
    completed_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT ai_workflow_row_version_check CHECK ((row_version > 0))
);


--
-- Name: ai_workflow_request; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ai_workflow_request (
    actor uuid NOT NULL,
    endpoint text NOT NULL,
    idempotency_key text NOT NULL,
    payload_hash text NOT NULL,
    receipt jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: app_user; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.app_user (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    username character varying(64) NOT NULL,
    password_hash text NOT NULL,
    full_name character varying(120) NOT NULL,
    role public.user_role NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    row_version integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_app_user_full_name_nonempty CHECK ((length(TRIM(BOTH FROM full_name)) > 0)),
    CONSTRAINT chk_app_user_password_hash_nonempty CHECK ((length(TRIM(BOTH FROM password_hash)) > 0)),
    CONSTRAINT chk_app_user_row_version_pos CHECK ((row_version > 0)),
    CONSTRAINT chk_app_user_username_fmt CHECK (((length(TRIM(BOTH FROM username)) >= 3) AND ((username)::text ~ '^[a-zA-Z0-9_.-]+$'::text)))
);


--
-- Name: audit_log; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    actor_user_id uuid,
    action public.audit_action NOT NULL,
    entity_type character varying(64) NOT NULL,
    entity_id uuid,
    occurred_at timestamp with time zone DEFAULT now() NOT NULL,
    ip inet,
    request_id character varying(64),
    outcome character varying(16) DEFAULT 'success'::character varying NOT NULL,
    detail jsonb DEFAULT '{}'::jsonb NOT NULL,
    CONSTRAINT chk_audit_detail_object CHECK ((jsonb_typeof(detail) = 'object'::text)),
    CONSTRAINT chk_audit_entity_type_nonempty CHECK ((length(TRIM(BOTH FROM entity_type)) > 0)),
    CONSTRAINT chk_audit_outcome CHECK (((outcome)::text = ANY ((ARRAY['success'::character varying, 'denied'::character varying, 'failure'::character varying])::text[])))
);


--
-- Name: field_ai_module; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.field_ai_module (
    field_definition_id uuid NOT NULL,
    ai_module_code character varying(32) NOT NULL,
    is_required boolean DEFAULT false NOT NULL,
    source_stt_refs text,
    CONSTRAINT chk_field_ai_module_code CHECK (((ai_module_code)::text = ANY ((ARRAY['ai_diagnosis'::character varying, 'ai_lab_test'::character varying, 'ai_treatment'::character varying, 'ai_medsafety'::character varying])::text[])))
);


--
-- Name: field_definition; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.field_definition (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(80) NOT NULL,
    label_vi character varying(200) NOT NULL,
    section_code public.section_code NOT NULL,
    data_type public.field_data_type NOT NULL,
    canonical_unit character varying(40),
    scope_status public.field_scope_status NOT NULL,
    storage_level character varying(24) DEFAULT 'visit_value'::character varying NOT NULL,
    is_calculated boolean DEFAULT false NOT NULL,
    min_value numeric,
    max_value numeric,
    validation_rule jsonb,
    help_text text,
    source_ref text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_field_def_bounds_numeric_only CHECK (((data_type = ANY (ARRAY['number'::public.field_data_type, 'integer'::public.field_data_type])) OR ((min_value IS NULL) AND (max_value IS NULL)))),
    CONSTRAINT chk_field_def_code_fmt CHECK (((code)::text ~ '^[a-z][a-z0-9_]*$'::text)),
    CONSTRAINT chk_field_def_label_nonempty CHECK ((length(TRIM(BOTH FROM label_vi)) > 0)),
    CONSTRAINT chk_field_def_min_max CHECK (((min_value IS NULL) OR (max_value IS NULL) OR (min_value <= max_value))),
    CONSTRAINT chk_field_def_source_nonempty CHECK ((length(TRIM(BOTH FROM source_ref)) > 0)),
    CONSTRAINT chk_field_def_storage_level CHECK (((storage_level)::text = ANY ((ARRAY['patient'::character varying, 'visit_value'::character varying, 'computed'::character varying, 'orthostatic_bp'::character varying, 'medication'::character varying, 'allergy'::character varying, 'lab_result'::character varying, 'visit'::character varying, 'diagnosis'::character varying, 'workflow_value'::character varying])::text[])))
);


--
-- Name: field_option; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.field_option (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    field_definition_id uuid NOT NULL,
    option_code character varying(64) NOT NULL,
    label_vi character varying(160) NOT NULL,
    display_order smallint NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT chk_field_option_code_fmt CHECK (((option_code)::text ~ '^[a-z0-9_]+$'::text)),
    CONSTRAINT chk_field_option_label_nonempty CHECK ((length(TRIM(BOTH FROM label_vi)) > 0)),
    CONSTRAINT chk_field_option_order_pos CHECK ((display_order > 0))
);


--
-- Name: form_field; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.form_field (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    form_version_id uuid NOT NULL,
    form_section_id uuid NOT NULL,
    field_definition_id uuid NOT NULL,
    display_order smallint NOT NULL,
    required_for_confirm boolean DEFAULT false NOT NULL,
    is_visible boolean DEFAULT true NOT NULL,
    is_readonly boolean DEFAULT false NOT NULL,
    custom_label_vi character varying(200),
    custom_help_text text,
    CONSTRAINT chk_form_field_order_pos CHECK ((display_order > 0))
);


--
-- Name: form_section; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.form_section (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    form_version_id uuid NOT NULL,
    section_code public.section_code NOT NULL,
    title_vi character varying(160) NOT NULL,
    description text,
    display_order smallint NOT NULL,
    CONSTRAINT chk_form_section_order_pos CHECK ((display_order > 0)),
    CONSTRAINT chk_form_section_title_nonempty CHECK ((length(TRIM(BOTH FROM title_vi)) > 0))
);


--
-- Name: form_template; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.form_template (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    code character varying(64) NOT NULL,
    name character varying(160) NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_form_template_code_fmt CHECK (((code)::text ~ '^[a-z][a-z0-9_]*$'::text)),
    CONSTRAINT chk_form_template_name_nonempty CHECK ((length(TRIM(BOTH FROM name)) > 0))
);


--
-- Name: form_version; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.form_version (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    form_template_id uuid NOT NULL,
    version_no integer NOT NULL,
    version_label character varying(32) NOT NULL,
    status public.form_version_status DEFAULT 'draft'::public.form_version_status NOT NULL,
    based_on_version_id uuid,
    change_note text,
    definition_overrides jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    published_at timestamp with time zone,
    published_by uuid,
    row_version integer DEFAULT 1 NOT NULL,
    CONSTRAINT chk_form_version_label_nonempty CHECK ((length(TRIM(BOTH FROM version_label)) > 0)),
    CONSTRAINT chk_form_version_no_pos CHECK ((version_no > 0)),
    CONSTRAINT chk_form_version_not_self_based CHECK (((based_on_version_id IS NULL) OR (based_on_version_id <> id))),
    CONSTRAINT chk_form_version_publish_meta CHECK ((((status = 'draft'::public.form_version_status) AND (published_at IS NULL) AND (published_by IS NULL)) OR ((status = ANY (ARRAY['published'::public.form_version_status, 'retired'::public.form_version_status])) AND (published_at IS NOT NULL) AND (published_by IS NOT NULL)))),
    CONSTRAINT chk_form_version_row_version_pos CHECK ((row_version > 0))
);


--
-- Name: password_reset_request; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_reset_request (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    username_entered character varying(64) NOT NULL,
    username_normalized character varying(64) NOT NULL,
    user_id uuid,
    note character varying(300),
    status character varying(16) DEFAULT 'pending'::character varying NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    last_requested_at timestamp with time zone DEFAULT now() NOT NULL,
    request_count integer DEFAULT 1 NOT NULL,
    handled_by uuid,
    handled_at timestamp with time zone,
    admin_note character varying(500),
    client_ip_hash character varying(64),
    CONSTRAINT chk_pw_reset_req_count CHECK ((request_count >= 1)),
    CONSTRAINT chk_pw_reset_req_handled CHECK (((((status)::text = 'pending'::text) AND (handled_by IS NULL) AND (handled_at IS NULL)) OR (((status)::text = ANY ((ARRAY['resolved'::character varying, 'rejected'::character varying])::text[])) AND (handled_by IS NOT NULL) AND (handled_at IS NOT NULL)))),
    CONSTRAINT chk_pw_reset_req_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'resolved'::character varying, 'rejected'::character varying])::text[]))),
    CONSTRAINT chk_pw_reset_req_username CHECK ((length(TRIM(BOTH FROM username_entered)) >= 1))
);


--
-- Name: patient; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patient (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    patient_code character varying(16) NOT NULL,
    external_patient_code character varying(64),
    cccd character varying(12),
    full_name character varying(120) NOT NULL,
    sex character varying(16) NOT NULL,
    birth_date date,
    birth_year smallint,
    declared_age smallint,
    row_version integer DEFAULT 1 NOT NULL,
    record_status character varying(16) DEFAULT 'active'::character varying NOT NULL,
    record_status_updated_at timestamp with time zone,
    record_status_updated_by uuid,
    created_by uuid NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_patient_age_precision_mutex CHECK ((num_nonnulls(birth_date, birth_year, declared_age) <= 1)),
    CONSTRAINT chk_patient_birth_date_range CHECK (((birth_date IS NULL) OR ((birth_date >= '1900-01-01'::date) AND (birth_date <= CURRENT_DATE)))),
    CONSTRAINT chk_patient_birth_year_range CHECK (((birth_year IS NULL) OR ((birth_year >= 1900) AND (birth_year <= 2100)))),
    CONSTRAINT chk_patient_cccd CHECK (((cccd IS NULL) OR ((cccd)::text ~ '^[0-9]{12}$'::text))),
    CONSTRAINT chk_patient_code_fmt CHECK (((patient_code)::text ~ '^BN-[0-9]{5}$'::text)),
    CONSTRAINT chk_patient_declared_age_range CHECK (((declared_age IS NULL) OR ((declared_age >= 0) AND (declared_age <= 120)))),
    CONSTRAINT chk_patient_full_name_len CHECK ((length(TRIM(BOTH FROM full_name)) >= 2)),
    CONSTRAINT chk_patient_record_status CHECK (((record_status)::text = ANY ((ARRAY['active'::character varying, 'locked'::character varying, 'archived'::character varying])::text[]))),
    CONSTRAINT chk_patient_row_version_pos CHECK ((row_version > 0)),
    CONSTRAINT chk_patient_sex CHECK (((sex)::text = ANY ((ARRAY['male'::character varying, 'female'::character varying, 'unknown'::character varying])::text[])))
);


--
-- Name: patient_care_assignment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patient_care_assignment (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    patient_id uuid NOT NULL,
    doctor_user_id uuid NOT NULL,
    assigned_at timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
    assigned_by uuid NOT NULL,
    reason text,
    revoked_at timestamp with time zone,
    revoked_by uuid,
    CONSTRAINT chk_care_reason_length CHECK (((reason IS NULL) OR (length(reason) <= 1000))),
    CONSTRAINT chk_care_revocation_pair CHECK (((revoked_at IS NULL) = (revoked_by IS NULL)))
);


--
-- Name: patient_record_request; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patient_record_request (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    patient_id uuid NOT NULL,
    request_type character varying(16) NOT NULL,
    reason character varying(500) NOT NULL,
    status character varying(16) DEFAULT 'pending'::character varying NOT NULL,
    requested_by uuid NOT NULL,
    requested_at timestamp with time zone DEFAULT now() NOT NULL,
    handled_by uuid,
    handled_at timestamp with time zone,
    admin_note character varying(500),
    CONSTRAINT chk_patient_record_req_handled CHECK (((((status)::text = 'pending'::text) AND (handled_by IS NULL) AND (handled_at IS NULL)) OR (((status)::text = ANY ((ARRAY['approved'::character varying, 'rejected'::character varying])::text[])) AND (handled_by IS NOT NULL) AND (handled_at IS NOT NULL)) OR (((status)::text = 'cancelled'::text) AND (handled_at IS NOT NULL)))),
    CONSTRAINT chk_patient_record_req_reason CHECK ((length(TRIM(BOTH FROM reason)) >= 3)),
    CONSTRAINT chk_patient_record_req_status CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'cancelled'::character varying])::text[]))),
    CONSTRAINT chk_patient_record_req_type CHECK (((request_type)::text = ANY ((ARRAY['lock'::character varying, 'delete'::character varying])::text[])))
);


--
-- Name: role_permission; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permission (
    role text NOT NULL,
    permission_code text NOT NULL,
    granted boolean NOT NULL,
    CONSTRAINT role_permission_check CHECK (((role <> 'admin'::text) OR (permission_code <> ALL (ARRAY['accounts.manage'::text, 'permissions.manage'::text])) OR granted)),
    CONSTRAINT role_permission_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'doctor'::text, 'nurse'::text])))
);


--
-- Name: temporary_credential; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.temporary_credential (
    user_id uuid NOT NULL,
    ciphertext bytea,
    expires_at timestamp with time zone NOT NULL
);


--
-- Name: user_session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_session (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    refresh_token_hash character varying(128) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    ip inet,
    user_agent character varying(255),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_user_session_expires_after_create CHECK ((expires_at > created_at)),
    CONSTRAINT chk_user_session_hash_nonempty CHECK ((length(TRIM(BOTH FROM refresh_token_hash)) > 0)),
    CONSTRAINT chk_user_session_revoked_after_create CHECK (((revoked_at IS NULL) OR (revoked_at >= created_at)))
);


--
-- Name: visit; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_code character varying(24) NOT NULL,
    external_visit_code character varying(64),
    patient_id uuid NOT NULL,
    form_version_id uuid NOT NULL,
    visit_date timestamp with time zone NOT NULL,
    visit_type character varying(32) DEFAULT 'outpatient_new'::character varying NOT NULL,
    chief_complaint text,
    clinical_note text,
    info_source character varying(64),
    medication_list_state text DEFAULT 'unknown'::text NOT NULL,
    allergy_list_state text DEFAULT 'unknown'::text NOT NULL,
    diagnosis_list_state text DEFAULT 'unknown'::text NOT NULL,
    status public.visit_status DEFAULT 'intake'::public.visit_status NOT NULL,
    assigned_doctor_id uuid,
    claimed_at timestamp with time zone,
    submitted_by uuid,
    submitted_at timestamp with time zone,
    current_revision_no integer DEFAULT 1 NOT NULL,
    created_by uuid NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    confirmed_at timestamp with time zone,
    confirmed_by uuid,
    confirm_note text,
    row_version integer DEFAULT 1 NOT NULL,
    CONSTRAINT chk_visit_code_fmt CHECK (((visit_code)::text ~ '^LK-[A-Z0-9-]+$'::text)),
    CONSTRAINT chk_visit_confirm_meta CHECK ((((status = ANY (ARRAY['draft'::public.visit_status, 'intake'::public.visit_status, 'waiting'::public.visit_status, 'in_progress'::public.visit_status])) AND (confirmed_at IS NULL) AND (confirmed_by IS NULL)) OR ((status = 'confirmed'::public.visit_status) AND (confirmed_at IS NOT NULL) AND (confirmed_by IS NOT NULL)))),
    CONSTRAINT chk_visit_revision_pos CHECK ((current_revision_no > 0)),
    CONSTRAINT chk_visit_row_version_pos CHECK ((row_version > 0)),
    CONSTRAINT chk_visit_type CHECK (((visit_type)::text = ANY ((ARRAY['outpatient_new'::character varying, 'follow_up'::character varying, 'acute_inpatient'::character varying])::text[]))),
    CONSTRAINT visit_allergy_list_state_check CHECK ((allergy_list_state = ANY (ARRAY['known'::text, 'none'::text, 'unknown'::text]))),
    CONSTRAINT visit_diagnosis_list_state_check CHECK ((diagnosis_list_state = ANY (ARRAY['known'::text, 'none'::text, 'unknown'::text]))),
    CONSTRAINT visit_medication_list_state_check CHECK ((medication_list_state = ANY (ARRAY['known'::text, 'none'::text, 'unknown'::text])))
);


--
-- Name: visit_allergy; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_allergy (
    atc_code text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    kind character varying(24) NOT NULL,
    agent_category character varying(32) DEFAULT 'therapeutic_drug'::character varying NOT NULL,
    allergen character varying(160) NOT NULL,
    reaction text,
    severity character varying(24) DEFAULT 'unknown'::character varying NOT NULL,
    recorded_at timestamp with time zone,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_allergy_agent_cat CHECK (((agent_category)::text = ANY ((ARRAY['therapeutic_drug'::character varying, 'contrast_media'::character varying, 'other'::character varying])::text[]))),
    CONSTRAINT chk_allergy_allergen_nonempty CHECK ((length(TRIM(BOTH FROM allergen)) > 0)),
    CONSTRAINT chk_allergy_kind CHECK (((kind)::text = ANY ((ARRAY['allergy'::character varying, 'adr'::character varying, 'intolerance'::character varying])::text[]))),
    CONSTRAINT chk_allergy_severity CHECK (((severity)::text = ANY ((ARRAY['mild'::character varying, 'moderate'::character varying, 'severe'::character varying, 'unknown'::character varying])::text[]))),
    CONSTRAINT visit_allergy_atc_code_check CHECK ((atc_code ~ '^[A-Z][0-9]{2}[A-Z]{2}[0-9]{2}$'::text))
);


--
-- Name: visit_diagnosis; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_diagnosis (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    code text NOT NULL,
    display text NOT NULL,
    role text NOT NULL,
    CONSTRAINT chk_visit_diagnosis_code CHECK ((code ~ '^[A-Z][0-9]{2}(\.[A-Z0-9]{1,4})?$'::text)),
    CONSTRAINT chk_visit_diagnosis_display CHECK (((length(btrim(display)) >= 1) AND (length(btrim(display)) <= 200))),
    CONSTRAINT chk_visit_diagnosis_role CHECK ((role = ANY (ARRAY['primary'::text, 'secondary'::text])))
);


--
-- Name: visit_lab_result; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_lab_result (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    lab_code character varying(80) NOT NULL,
    lab_subtype character varying(64),
    value_num numeric,
    value_text text,
    unit character varying(40),
    measured_at timestamp with time zone NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_lab_has_value CHECK (((value_num IS NOT NULL) OR ((value_text IS NOT NULL) AND (length(TRIM(BOTH FROM value_text)) > 0)))),
    CONSTRAINT chk_lab_unit_required_for_num CHECK (((value_num IS NULL) OR ((unit IS NOT NULL) AND (length(TRIM(BOTH FROM unit)) > 0)))),
    CONSTRAINT chk_lab_value_num_nonneg CHECK (((value_num IS NULL) OR (value_num >= (0)::numeric)))
);


--
-- Name: visit_medication; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_medication (
    atc_code text,
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    medication_group character varying(32) DEFAULT 'prescribed'::character varying NOT NULL,
    drug_name character varying(160) NOT NULL,
    active_ingredient character varying(160),
    strength character varying(64),
    dose numeric,
    unit character varying(32),
    frequency character varying(80),
    route character varying(32),
    status character varying(24) DEFAULT 'active'::character varying NOT NULL,
    started_at date,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_med_dose_pos CHECK (((dose IS NULL) OR (dose > (0)::numeric))),
    CONSTRAINT chk_med_drug_name_nonempty CHECK ((length(TRIM(BOTH FROM drug_name)) > 0)),
    CONSTRAINT chk_med_group CHECK (((medication_group)::text = ANY ((ARRAY['prescribed'::character varying, 'otc_supplement_tcm'::character varying])::text[]))),
    CONSTRAINT chk_med_route CHECK (((route IS NULL) OR ((route)::text = ANY ((ARRAY['oral'::character varying, 'iv'::character varying, 'subcutaneous'::character varying, 'inhaled'::character varying, 'topical'::character varying, 'other'::character varying])::text[])))),
    CONSTRAINT chk_med_status CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'stopped'::character varying, 'proposed'::character varying])::text[]))),
    CONSTRAINT visit_medication_atc_code_check CHECK ((atc_code ~ '^[A-Z][0-9]{2}[A-Z]{2}[0-9]{2}$'::text))
);


--
-- Name: visit_orthostatic_bp; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_orthostatic_bp (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    "position" public.bp_position NOT NULL,
    minute_after smallint,
    systolic smallint NOT NULL,
    diastolic smallint NOT NULL,
    heart_rate smallint,
    measured_at timestamp with time zone NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_bp_diastolic_range CHECK (((diastolic >= 20) AND (diastolic <= 200))),
    CONSTRAINT chk_bp_hr_range CHECK (((heart_rate IS NULL) OR ((heart_rate >= 20) AND (heart_rate <= 300)))),
    CONSTRAINT chk_bp_minute_after CHECK (((minute_after IS NULL) OR ((minute_after >= 0) AND (minute_after <= 60)))),
    CONSTRAINT chk_bp_sys_gt_dia CHECK ((systolic > diastolic)),
    CONSTRAINT chk_bp_systolic_range CHECK (((systolic >= 40) AND (systolic <= 300)))
);


--
-- Name: visit_revision; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_revision (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    visit_id uuid NOT NULL,
    revision_no integer NOT NULL,
    form_version_id uuid NOT NULL,
    revision_type character varying(32) DEFAULT 'confirmed_snapshot'::character varying NOT NULL,
    change_reason text NOT NULL,
    snapshot_data jsonb NOT NULL,
    created_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_visit_rev_no_pos CHECK ((revision_no > 0)),
    CONSTRAINT chk_visit_rev_reason_nonempty CHECK ((length(TRIM(BOTH FROM change_reason)) > 0)),
    CONSTRAINT chk_visit_rev_snapshot_obj CHECK ((jsonb_typeof(snapshot_data) = 'object'::text)),
    CONSTRAINT chk_visit_rev_type CHECK (((revision_type)::text = ANY ((ARRAY['confirmed_snapshot'::character varying, 'post_confirm_amendment'::character varying])::text[])))
);


--
-- Name: visit_value; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_value (
    visit_id uuid NOT NULL,
    field_definition_id uuid NOT NULL,
    answer jsonb,
    unknown_reason character varying(500),
    value_state public.value_state NOT NULL,
    value_num numeric,
    value_text text,
    value_bool boolean,
    value_date date,
    field_option_id uuid,
    unit character varying(40),
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chk_visit_value_state_cols CHECK ((((value_state = 'unknown'::public.value_state) AND (value_num IS NULL) AND (value_text IS NULL) AND (value_bool IS NULL) AND (value_date IS NULL) AND (field_option_id IS NULL) AND (unit IS NULL)) OR ((value_state = 'answered'::public.value_state) AND (num_nonnulls(value_num, value_text, value_bool, value_date, field_option_id) <= 1))))
);


--
-- Name: visit_value_option; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.visit_value_option (
    visit_id uuid NOT NULL,
    field_definition_id uuid NOT NULL,
    field_option_id uuid NOT NULL
);


--
-- Name: workflow_pharmacist_assignment; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.workflow_pharmacist_assignment (
    patient_id uuid NOT NULL,
    pharmacist_user_id uuid NOT NULL,
    assigned_by uuid NOT NULL,
    assigned_at timestamp with time zone DEFAULT now() NOT NULL,
    revoked_at timestamp with time zone
);


--
-- Data for Name: ai_module_confirmation; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ai_module_decision; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ai_module_run; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ai_workflow; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: ai_workflow_request; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: app_user; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.app_user (id, username, password_hash, full_name, role, is_active, row_version, created_at, updated_at) VALUES
	('3259a713-567a-585f-ad0e-fc200f0ed954', 'doctor_demo', '$argon2id$v=19$m=65536,t=3,p=4$cGxhY2Vob2xkZXJfc2FsdF8x$placeholder_hash_only_not_for_prod_doctor_01', 'BS. Nguyễn Minh Tâm (Mẫu)', 'doctor', true, 1, '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('fb65ae24-3f49-5dc1-8b5a-b08957ac449e', 'admin_demo', '$argon2id$v=19$m=65536,t=3,p=4$cGxhY2Vob2xkZXJfc2FsdF8y$placeholder_hash_only_not_for_prod_admin_02', 'Quản trị viên Hệ thống (Mẫu)', 'admin', true, 1, '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07');


--
-- Data for Name: audit_log; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: field_ai_module; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.field_ai_module (field_definition_id, ai_module_code, is_required, source_stt_refs) VALUES
	('170072c5-c444-5903-a04d-f7ed0b0e54af', 'ai_diagnosis', false, 'STT 1'),
	('39f17379-aabd-5e93-aafa-2646e07d867b', 'ai_diagnosis', false, 'STT 2'),
	('a499185d-1672-5aca-b817-91623acbc877', 'ai_diagnosis', false, 'STT 6'),
	('a499185d-1672-5aca-b817-91623acbc877', 'ai_lab_test', false, 'STT 111'),
	('f6858393-ef73-5968-b109-60f469f2a936', 'ai_diagnosis', false, 'STT 7'),
	('dbb35cfc-0cf8-5fc0-ace7-b4b9132495e2', 'ai_diagnosis', false, 'STT 8'),
	('35f96590-807f-5448-af94-5b0584b67bc3', 'ai_diagnosis', false, 'STT 9'),
	('25e8b0b5-1b6a-5dc4-9d20-f7962af8bcd8', 'ai_diagnosis', false, 'STT 10'),
	('3dc51dcb-e37d-5056-b340-45cbc638ddac', 'ai_diagnosis', false, 'STT 11'),
	('a768cbca-16ed-5214-a7e5-359606f06031', 'ai_diagnosis', false, 'STT 12'),
	('2cd0ff9d-2835-54ac-aced-302304306ad5', 'ai_diagnosis', false, 'STT 13'),
	('d2c7e4e0-f942-5dcd-9bfb-a2002e635ed3', 'ai_diagnosis', false, 'STT 14'),
	('91da2089-39d9-57be-9f87-bfefdac357a9', 'ai_diagnosis', false, 'STT 15'),
	('91da2089-39d9-57be-9f87-bfefdac357a9', 'ai_medsafety', false, 'STT 192'),
	('691b1ac3-3915-52b8-b765-d937c338b47a', 'ai_diagnosis', false, 'STT 16'),
	('5eb5ccb5-6980-597f-9f70-8352b9ba6975', 'ai_diagnosis', false, 'STT 17'),
	('5eb5ccb5-6980-597f-9f70-8352b9ba6975', 'ai_medsafety', false, 'STT 192'),
	('80192ec2-7569-587e-8e31-310464bea9d2', 'ai_diagnosis', false, 'STT 18'),
	('91b0c4e9-14da-5e8f-91bd-b69482daec6c', 'ai_diagnosis', false, 'STT 19'),
	('515a7beb-6424-5d66-84a8-2645b376c193', 'ai_diagnosis', false, 'STT 20'),
	('e848869f-cf00-5a84-8978-f7653c7afbd3', 'ai_diagnosis', false, 'STT 21'),
	('7b160361-acb0-5599-a565-97ce33f4b615', 'ai_diagnosis', false, 'STT 22'),
	('66f54ba3-cb1c-510d-ba02-6c4b2f68c4e7', 'ai_diagnosis', false, 'STT 81'),
	('0ba20ca4-592a-5a46-9faf-7e66a2337912', 'ai_diagnosis', false, 'STT 83'),
	('0ba20ca4-592a-5a46-9faf-7e66a2337912', 'ai_treatment', false, 'STT 153'),
	('c240a5e9-11e2-5872-9e53-bb7625d44f80', 'ai_diagnosis', false, 'STT 86'),
	('3f227d05-a518-561e-99f9-cd9ae90d2997', 'ai_diagnosis', false, 'STT 82'),
	('ac9f9bcc-52d3-55db-9e2d-a7b83b42b92c', 'ai_diagnosis', false, 'STT 82'),
	('ff7258a6-6c28-5834-a841-228e81b5b89b', 'ai_diagnosis', false, 'STT 83'),
	('d040189c-1f1c-5e9e-a6bb-87734d1cf3e6', 'ai_diagnosis', false, 'STT 85'),
	('a8822ab3-3f8f-5ea2-af96-d94932cd4330', 'ai_treatment', false, 'STT 154'),
	('87be28ab-1899-5738-94ba-79c0a26f7ec9', 'ai_diagnosis', false, 'STT 3'),
	('8e5d891f-c0db-528c-9875-568adaa2837c', 'ai_diagnosis', false, 'STT 4'),
	('8e5d891f-c0db-528c-9875-568adaa2837c', 'ai_medsafety', false, 'STT 194'),
	('81d6bc40-74fd-5b35-a9d2-480d4a499937', 'ai_diagnosis', false, 'STT 5'),
	('76142158-0458-58ee-a5b7-41f6eb881c57', 'ai_diagnosis', false, 'STT 23, STT 24'),
	('76142158-0458-58ee-a5b7-41f6eb881c57', 'ai_medsafety', false, 'STT 188'),
	('76142158-0458-58ee-a5b7-41f6eb881c57', 'ai_treatment', false, 'STT 156, STT 169'),
	('c16244e4-463c-52ca-8f3a-fce1d6f9a8d4', 'ai_diagnosis', false, 'STT 23, STT 24'),
	('c16244e4-463c-52ca-8f3a-fce1d6f9a8d4', 'ai_medsafety', false, 'STT 188'),
	('c16244e4-463c-52ca-8f3a-fce1d6f9a8d4', 'ai_treatment', false, 'STT 156, STT 169'),
	('95c3e0e5-3ea8-5595-bfc1-2363f3c5373b', 'ai_diagnosis', false, 'STT 23, STT 24'),
	('95c3e0e5-3ea8-5595-bfc1-2363f3c5373b', 'ai_medsafety', false, 'STT 188'),
	('95c3e0e5-3ea8-5595-bfc1-2363f3c5373b', 'ai_treatment', false, 'STT 156'),
	('a64408d9-2bec-5e72-bd49-25709f60b54a', 'ai_diagnosis', false, 'STT 23, STT 24'),
	('a64408d9-2bec-5e72-bd49-25709f60b54a', 'ai_medsafety', false, 'STT 188'),
	('a64408d9-2bec-5e72-bd49-25709f60b54a', 'ai_treatment', false, 'STT 156, STT 169'),
	('08e64d3e-62ec-5951-a020-98edbaa7756a', 'ai_diagnosis', false, 'STT 25'),
	('08e64d3e-62ec-5951-a020-98edbaa7756a', 'ai_medsafety', false, 'STT 189'),
	('08e64d3e-62ec-5951-a020-98edbaa7756a', 'ai_treatment', false, 'STT 157');
INSERT INTO public.field_ai_module (field_definition_id, ai_module_code, is_required, source_stt_refs) VALUES
	('03e518a5-ce73-58fb-86e6-f28f2d1c30ab', 'ai_diagnosis', false, 'STT 26'),
	('4b48b30f-15e3-5098-821e-5c4641938dd4', 'ai_diagnosis', false, 'STT 27'),
	('4b48b30f-15e3-5098-821e-5c4641938dd4', 'ai_treatment', false, 'STT 158'),
	('a0f49c79-5167-5f5b-a164-6159e26392b9', 'ai_diagnosis', false, 'STT 28'),
	('a0f49c79-5167-5f5b-a164-6159e26392b9', 'ai_lab_test', false, 'STT 111'),
	('6a295959-0f95-5691-ae1b-ecab36ae09a3', 'ai_diagnosis', false, 'STT 29'),
	('428c9f96-2b22-5834-abbe-e2ceaed8c564', 'ai_diagnosis', false, 'STT 30'),
	('3d7d2ef8-ec36-5bcc-943a-c7f61aa6d142', 'ai_diagnosis', false, 'STT 31'),
	('8a53e4a6-3e55-533b-8658-cf63290c4dc4', 'ai_diagnosis', false, 'STT 32'),
	('8a53e4a6-3e55-533b-8658-cf63290c4dc4', 'ai_lab_test', false, 'STT 111'),
	('618e194c-293f-5c10-9cc6-dea4b18ffee4', 'ai_diagnosis', false, 'STT 33'),
	('d1305822-713d-501b-986e-0d3eb3aa361f', 'ai_diagnosis', false, 'STT 34'),
	('06725da5-314f-5296-9a37-eb89c085254a', 'ai_diagnosis', false, 'STT 35'),
	('06725da5-314f-5296-9a37-eb89c085254a', 'ai_treatment', false, 'STT 155'),
	('510091f7-b964-51ab-820d-1da85eeadcbe', 'ai_treatment', false, 'STT 155'),
	('b50ba240-e677-5fe9-bd04-76efd9cfedc1', 'ai_diagnosis', false, 'STT 45'),
	('b50ba240-e677-5fe9-bd04-76efd9cfedc1', 'ai_treatment', false, 'STT 165'),
	('8ad8e55d-93ec-5eb8-9f5c-f93abcd8ecc7', 'ai_diagnosis', false, 'STT 46'),
	('8ad8e55d-93ec-5eb8-9f5c-f93abcd8ecc7', 'ai_lab_test', false, 'STT 115'),
	('8ad8e55d-93ec-5eb8-9f5c-f93abcd8ecc7', 'ai_treatment', false, 'STT 165'),
	('532b16a9-13a5-5be2-8bcf-d49956053e43', 'ai_diagnosis', false, 'STT 47'),
	('49687dc7-7181-5353-82fd-74959503587f', 'ai_diagnosis', false, 'STT 48'),
	('49687dc7-7181-5353-82fd-74959503587f', 'ai_lab_test', false, 'STT 115'),
	('49687dc7-7181-5353-82fd-74959503587f', 'ai_treatment', false, 'STT 165'),
	('d8992296-2a89-5bf5-bae7-636ead74f2ca', 'ai_diagnosis', false, 'STT 49'),
	('c74576ef-79e8-547f-81d5-fd2514df182f', 'ai_diagnosis', false, 'STT 50'),
	('2b3ef450-40bb-583d-ac9d-3d84b1af60bd', 'ai_diagnosis', false, 'STT 52'),
	('3081821e-efa4-5083-ac2e-813206605005', 'ai_diagnosis', false, 'STT 53'),
	('b9d7409d-eb01-552d-b929-46f1d42601d9', 'ai_diagnosis', false, 'STT 54'),
	('b9d7409d-eb01-552d-b929-46f1d42601d9', 'ai_treatment', false, 'STT 165'),
	('daa08db7-f85a-5918-ae72-96bfe4fb8d81', 'ai_diagnosis', false, 'STT 55'),
	('159dd9b4-6356-525e-8f30-d4793a877089', 'ai_diagnosis', false, 'STT 56'),
	('e8fd0d75-6878-5aec-8cd4-6c95994951ee', 'ai_diagnosis', false, 'STT 57'),
	('16c88750-c75d-5dc5-b596-141a6a5d0187', 'ai_diagnosis', false, 'STT 58'),
	('8aac6c31-d15b-56be-a6ad-ac347ccae8c3', 'ai_diagnosis', false, 'STT 59'),
	('f54ede28-e925-5449-88f7-0f0c7940a2f0', 'ai_diagnosis', false, 'STT 60'),
	('54a49627-29d0-5a26-b50f-a4bba572771b', 'ai_diagnosis', false, 'STT 61'),
	('adcdecf0-c0fd-5d20-ab9b-249c3d7a9464', 'ai_diagnosis', false, 'STT 64'),
	('adcdecf0-c0fd-5d20-ab9b-249c3d7a9464', 'ai_lab_test', false, 'STT 115'),
	('adcdecf0-c0fd-5d20-ab9b-249c3d7a9464', 'ai_treatment', false, 'STT 165'),
	('858fb830-99c6-5693-b36a-69451cb1c4a3', 'ai_diagnosis', false, 'STT 65'),
	('858fb830-99c6-5693-b36a-69451cb1c4a3', 'ai_lab_test', false, 'STT 115'),
	('0315dc5e-decc-5637-a1b9-dfa2478004e0', 'ai_diagnosis', false, 'STT 66'),
	('a0f1e38b-0834-5c27-b14d-ad280562c5f1', 'ai_diagnosis', false, 'STT 67'),
	('e2c29158-9a56-5eae-81dc-0e0cbcf1e37c', 'ai_diagnosis', false, 'STT 68'),
	('3c7003ce-a478-5df2-bf15-94bb4d2ab90d', 'ai_diagnosis', false, 'STT 69'),
	('678277c9-23ae-5583-8d1c-ddff0ac5dc26', 'ai_diagnosis', false, 'STT 70'),
	('0b21dc12-7d72-59b4-92d4-795256ce3820', 'ai_diagnosis', false, 'STT 71'),
	('1484fb07-fa20-51b3-a744-b76133efcba7', 'ai_diagnosis', false, 'STT 45'),
	('dd0f7c69-6b48-5861-9d0f-fb86354dc185', 'ai_lab_test', false, 'STT 118');
INSERT INTO public.field_ai_module (field_definition_id, ai_module_code, is_required, source_stt_refs) VALUES
	('93f04340-e597-5be4-8fa4-0cf540d57bbf', 'ai_diagnosis', false, 'STT 72'),
	('93f04340-e597-5be4-8fa4-0cf540d57bbf', 'ai_lab_test', false, 'STT 116'),
	('93f04340-e597-5be4-8fa4-0cf540d57bbf', 'ai_medsafety', false, 'STT 181, STT 182'),
	('93f04340-e597-5be4-8fa4-0cf540d57bbf', 'ai_treatment', false, 'STT 163'),
	('60838194-7c49-5468-954d-8583525ca985', 'ai_diagnosis', false, 'STT 73'),
	('60838194-7c49-5468-954d-8583525ca985', 'ai_medsafety', false, 'STT 183'),
	('25807e9e-4b9b-5e8a-8908-5388d2a4f35d', 'ai_lab_test', false, 'STT 117'),
	('25807e9e-4b9b-5e8a-8908-5388d2a4f35d', 'ai_medsafety', false, 'STT 184'),
	('25807e9e-4b9b-5e8a-8908-5388d2a4f35d', 'ai_treatment', false, 'STT 164'),
	('26142240-f585-5487-adbf-bfc16b46475d', 'ai_lab_test', false, 'STT 117'),
	('53a014c1-65ff-5099-90f9-699c3d59e037', 'ai_diagnosis', false, 'STT 73'),
	('364197bf-2007-55f1-80b7-2e843e318dc6', 'ai_treatment', false, 'STT 163'),
	('a5036b67-843e-5bd0-8341-aa50e7ccdd8b', 'ai_diagnosis', false, 'STT 74'),
	('a5036b67-843e-5bd0-8341-aa50e7ccdd8b', 'ai_lab_test', false, 'STT 113'),
	('a5036b67-843e-5bd0-8341-aa50e7ccdd8b', 'ai_medsafety', false, 'STT 189'),
	('f9d40c98-a4cc-565b-a2f8-ee897fdf1300', 'ai_diagnosis', false, 'STT 74'),
	('f9d40c98-a4cc-565b-a2f8-ee897fdf1300', 'ai_medsafety', false, 'STT 189'),
	('13298908-40d3-5891-8a9a-2f70a9ef0ad0', 'ai_diagnosis', false, 'STT 75'),
	('13298908-40d3-5891-8a9a-2f70a9ef0ad0', 'ai_lab_test', false, 'STT 113'),
	('13298908-40d3-5891-8a9a-2f70a9ef0ad0', 'ai_treatment', false, 'STT 160'),
	('4ae36d03-1c2d-5438-9865-aa137dd8c993', 'ai_diagnosis', false, 'STT 75, STT 76, STT 79, STT 80'),
	('4ae36d03-1c2d-5438-9865-aa137dd8c993', 'ai_medsafety', false, 'STT 185, STT 186, STT 187'),
	('4ae36d03-1c2d-5438-9865-aa137dd8c993', 'ai_treatment', false, 'STT 160, STT 161, STT 162'),
	('c632fdaf-9a99-5d20-8988-262a7edb16bc', 'ai_diagnosis', false, 'STT 75'),
	('c632fdaf-9a99-5d20-8988-262a7edb16bc', 'ai_lab_test', false, 'STT 113'),
	('c632fdaf-9a99-5d20-8988-262a7edb16bc', 'ai_treatment', false, 'STT 160'),
	('a1ddd615-e7d8-51fa-a43c-da227ad37652', 'ai_diagnosis', false, 'STT 75, STT 76, STT 79, STT 80'),
	('a1ddd615-e7d8-51fa-a43c-da227ad37652', 'ai_medsafety', false, 'STT 185, STT 186, STT 187'),
	('a1ddd615-e7d8-51fa-a43c-da227ad37652', 'ai_treatment', false, 'STT 160, STT 161, STT 162'),
	('aa3b2f8c-8180-587c-9b87-b2c2b5485589', 'ai_diagnosis', false, 'STT 76'),
	('45837d96-35bc-5120-9d20-509511dc73d3', 'ai_diagnosis', false, 'STT 76'),
	('28ffd661-6e7b-5883-98b6-4da9d90d043d', 'ai_diagnosis', false, 'STT 77'),
	('28ffd661-6e7b-5883-98b6-4da9d90d043d', 'ai_lab_test', false, 'STT 113'),
	('28ffd661-6e7b-5883-98b6-4da9d90d043d', 'ai_treatment', false, 'STT 159'),
	('341e763a-76c1-51db-b5fd-afa6a0344c9e', 'ai_diagnosis', false, 'STT 77'),
	('11c5bc8e-7100-5f08-833e-a631b47ccaf0', 'ai_diagnosis', false, 'STT 77'),
	('11c5bc8e-7100-5f08-833e-a631b47ccaf0', 'ai_treatment', false, 'STT 159'),
	('f73ecfdc-7d2a-5ecd-8fbc-1688bc0b6d60', 'ai_diagnosis', false, 'STT 78'),
	('f73ecfdc-7d2a-5ecd-8fbc-1688bc0b6d60', 'ai_lab_test', false, 'STT 113'),
	('afc12a73-8745-53ee-a819-ed5764154db3', 'ai_diagnosis', false, 'STT 78'),
	('e4845f99-e3c8-5263-87e6-cd7f23d2496d', 'ai_diagnosis', false, 'STT 79'),
	('e4845f99-e3c8-5263-87e6-cd7f23d2496d', 'ai_lab_test', false, 'STT 114'),
	('e4845f99-e3c8-5263-87e6-cd7f23d2496d', 'ai_medsafety', false, 'STT 185'),
	('e4845f99-e3c8-5263-87e6-cd7f23d2496d', 'ai_treatment', false, 'STT 161'),
	('92847c23-e430-52cb-9de6-4abda9d7bc27', 'ai_diagnosis', false, 'STT 79'),
	('92847c23-e430-52cb-9de6-4abda9d7bc27', 'ai_lab_test', false, 'STT 114'),
	('92847c23-e430-52cb-9de6-4abda9d7bc27', 'ai_medsafety', false, 'STT 185'),
	('92847c23-e430-52cb-9de6-4abda9d7bc27', 'ai_treatment', false, 'STT 161'),
	('e17fa29e-7803-56c5-89a1-018c9222a39c', 'ai_diagnosis', false, 'STT 80'),
	('e17fa29e-7803-56c5-89a1-018c9222a39c', 'ai_medsafety', false, 'STT 186');
INSERT INTO public.field_ai_module (field_definition_id, ai_module_code, is_required, source_stt_refs) VALUES
	('96d1b6b1-8474-5f12-a2e9-70c099b81d42', 'ai_diagnosis', false, 'STT 80'),
	('96d1b6b1-8474-5f12-a2e9-70c099b81d42', 'ai_lab_test', false, 'STT 114'),
	('96d1b6b1-8474-5f12-a2e9-70c099b81d42', 'ai_medsafety', false, 'STT 186'),
	('96d1b6b1-8474-5f12-a2e9-70c099b81d42', 'ai_treatment', false, 'STT 162'),
	('37cb154e-7413-5e1b-b640-269fedaf41e3', 'ai_diagnosis', false, 'STT 80'),
	('37cb154e-7413-5e1b-b640-269fedaf41e3', 'ai_lab_test', false, 'STT 114'),
	('37cb154e-7413-5e1b-b640-269fedaf41e3', 'ai_medsafety', false, 'STT 186'),
	('37cb154e-7413-5e1b-b640-269fedaf41e3', 'ai_treatment', false, 'STT 162'),
	('79bb27e6-8617-54a1-92f8-a4c447a89fc8', 'ai_diagnosis', false, 'STT 84'),
	('19829bf3-27e0-59b8-bd0c-3634a44b7714', 'ai_lab_test', false, 'STT 114'),
	('19829bf3-27e0-59b8-bd0c-3634a44b7714', 'ai_medsafety', false, 'STT 187'),
	('19829bf3-27e0-59b8-bd0c-3634a44b7714', 'ai_treatment', false, 'STT 162'),
	('8faac762-dd2b-5b28-9a2f-3b47ce982174', 'ai_diagnosis', false, 'STT 39'),
	('8faac762-dd2b-5b28-9a2f-3b47ce982174', 'ai_medsafety', false, 'STT 191'),
	('ab0ff0d1-de8b-5f4c-95af-e8a1742b7b08', 'ai_diagnosis', false, 'STT 42'),
	('ab0ff0d1-de8b-5f4c-95af-e8a1742b7b08', 'ai_medsafety', false, 'STT 194'),
	('ab0ff0d1-de8b-5f4c-95af-e8a1742b7b08', 'ai_treatment', false, 'STT 170'),
	('218c5eda-af09-59fc-bf95-8dedacf157b1', 'ai_diagnosis', false, 'STT 43'),
	('218c5eda-af09-59fc-bf95-8dedacf157b1', 'ai_medsafety', false, 'STT 193'),
	('218c5eda-af09-59fc-bf95-8dedacf157b1', 'ai_treatment', false, 'STT 171'),
	('627dcfcb-f93a-57a5-9a0f-b2a9374651d0', 'ai_diagnosis', false, 'STT 87'),
	('627dcfcb-f93a-57a5-9a0f-b2a9374651d0', 'ai_medsafety', false, 'STT 195'),
	('627dcfcb-f93a-57a5-9a0f-b2a9374651d0', 'ai_treatment', false, 'STT 171'),
	('e2b25c8d-3689-5a91-8af3-283bf564e8ef', 'ai_diagnosis', false, 'STT 87'),
	('badab604-5d20-50b7-828d-9d350ff74005', 'ai_diagnosis', false, 'STT 88'),
	('badab604-5d20-50b7-828d-9d350ff74005', 'ai_lab_test', false, 'STT 120'),
	('badab604-5d20-50b7-828d-9d350ff74005', 'ai_medsafety', false, 'STT 196'),
	('4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'ai_diagnosis', false, 'STT 89'),
	('4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'ai_medsafety', false, 'STT 196'),
	('2c1d50ad-4da7-5c36-8b08-540e7256f6de', 'ai_diagnosis', false, 'STT 90'),
	('7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'ai_diagnosis', false, 'STT 92'),
	('7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'ai_medsafety', false, 'STT 195'),
	('233ff63e-af9d-5432-86c4-618c07d117fc', 'ai_diagnosis', false, 'STT 36'),
	('233ff63e-af9d-5432-86c4-618c07d117fc', 'ai_lab_test', false, 'STT 112'),
	('233ff63e-af9d-5432-86c4-618c07d117fc', 'ai_medsafety', false, 'STT 190'),
	('233ff63e-af9d-5432-86c4-618c07d117fc', 'ai_treatment', false, 'STT 166'),
	('b9452097-18b8-504b-b1a6-1a1b278daa55', 'ai_diagnosis', false, 'STT 38'),
	('b9452097-18b8-504b-b1a6-1a1b278daa55', 'ai_lab_test', false, 'STT 112'),
	('b9452097-18b8-504b-b1a6-1a1b278daa55', 'ai_medsafety', false, 'STT 191'),
	('b9452097-18b8-504b-b1a6-1a1b278daa55', 'ai_treatment', false, 'STT 167'),
	('2922f744-4462-5fc0-a081-e99447a11c77', 'ai_diagnosis', false, 'STT 40'),
	('2922f744-4462-5fc0-a081-e99447a11c77', 'ai_treatment', false, 'STT 169'),
	('9c2fd5f2-125d-5a96-a9a4-8a48ded96d2f', 'ai_diagnosis', false, 'STT 41'),
	('9c2fd5f2-125d-5a96-a9a4-8a48ded96d2f', 'ai_medsafety', false, 'STT 194'),
	('9c2fd5f2-125d-5a96-a9a4-8a48ded96d2f', 'ai_treatment', false, 'STT 170'),
	('097ecb28-667e-5464-b772-d2f0afb307e1', 'ai_diagnosis', false, 'STT 91'),
	('88b17e13-6690-5c15-94ec-f74466490049', 'ai_lab_test', false, 'STT 112'),
	('10a89a5b-4edf-53ad-9634-a742c86626d6', 'ai_lab_test', false, 'STT 119'),
	('6f2d7f3f-caa4-5170-8794-0485b5e5bb69', 'ai_lab_test', false, 'STT 120'),
	('88e58f1a-5dfa-541c-a175-02371250be7a', 'ai_treatment', false, 'STT 168');
INSERT INTO public.field_ai_module (field_definition_id, ai_module_code, is_required, source_stt_refs) VALUES
	('6969a5bf-c330-597d-8a84-58de8fdfc958', 'ai_medsafety', false, 'STT 193'),
	('3c70cdb8-2b39-5691-a19c-4431fb27f840', 'ai_lab_test', false, 'STT 120'),
	('3c70cdb8-2b39-5691-a19c-4431fb27f840', 'ai_treatment', false, 'STT 172'),
	('34d18f70-403f-518d-923d-99ac3763fb69', 'ai_treatment', false, 'STT 150'),
	('e1682ea7-28dd-5846-93c0-8898d95229e5', 'ai_treatment', false, 'STT 151'),
	('765dac8f-692c-54a5-b5cc-46ef785af1b5', 'ai_treatment', false, 'STT 152'),
	('5d865ecf-cc93-5e87-9450-a7e090df4467', 'ai_diagnosis', true, 'C1 test workflow'),
	('5d865ecf-cc93-5e87-9450-a7e090df4467', 'ai_lab_test', true, 'C1 test workflow'),
	('08af38c4-fd68-5b32-a98f-93c277563186', 'ai_diagnosis', true, 'C1 test workflow'),
	('08af38c4-fd68-5b32-a98f-93c277563186', 'ai_lab_test', true, 'C1 test workflow'),
	('20f1a824-3ae8-55bc-9015-078796548274', 'ai_diagnosis', true, 'C1 test workflow'),
	('20f1a824-3ae8-55bc-9015-078796548274', 'ai_lab_test', true, 'C1 test workflow'),
	('ba173950-cf5e-5a57-8922-2d088668383e', 'ai_diagnosis', true, 'C1 test workflow'),
	('ba173950-cf5e-5a57-8922-2d088668383e', 'ai_lab_test', true, 'C1 test workflow'),
	('caa6bb2e-4852-584d-86a6-9e958c601da9', 'ai_diagnosis', true, 'C1 test workflow'),
	('caa6bb2e-4852-584d-86a6-9e958c601da9', 'ai_lab_test', true, 'C1 test workflow'),
	('5449c18b-291d-5b40-b9b4-4582c03614b2', 'ai_treatment', true, 'C1 test workflow'),
	('9c631764-42d2-5647-8789-63568a12f73c', 'ai_treatment', true, 'C1 test workflow'),
	('6a166d96-1e33-51a6-825e-ccfdf8786750', 'ai_treatment', true, 'C1 test workflow'),
	('ad596e35-1ca0-56f9-8a14-c06e5eb7bee7', 'ai_treatment', true, 'C1 test workflow'),
	('35b02ec3-7f0c-56b1-9d2d-c380274193c6', 'ai_treatment', true, 'C1 test workflow'),
	('2ca11529-be49-5d2d-8738-8bd323322aab', 'ai_diagnosis', true, 'C1 test workflow'),
	('2ca11529-be49-5d2d-8738-8bd323322aab', 'ai_lab_test', true, 'C1 test workflow');


--
-- Data for Name: field_definition; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.field_definition (id, code, label_vi, section_code, data_type, canonical_unit, scope_status, storage_level, is_calculated, min_value, max_value, validation_rule, help_text, source_ref, created_at, updated_at) VALUES
	('170072c5-c444-5903-a04d-f7ed0b0e54af', 'luot_tuoi', 'Tuổi tại thời điểm khám', 'hanh_chinh', 'integer', 'tuổi', 'mvp', 'computed', true, 0, 120, NULL, 'Tự động tính từ ngày sinh/năm sinh/tuổi khai báo tại thời điểm khám (0–120 tuổi).', 'TL06 R2/STT 1 (tuoi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('39f17379-aabd-5e93-aafa-2646e07d867b', 'bn_gioi_tinh', 'Giới tính sinh học', 'hanh_chinh', 'single_choice', NULL, 'mvp', 'patient', false, NULL, NULL, NULL, 'Giới tính sinh học của bệnh nhân (lưu ở bảng patient).', 'TL06 R3/STT 2 (gioi_tinh)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a499185d-1672-5aca-b817-91623acbc877', 'kho_tho_khi_gang_suc', 'Khó thở khi gắng sức', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Triệu chứng cơ năng điển hình của suy tim (TL01 Bảng 3).', 'TL06 R7/STT 6 (kho_tho_khi_gang_suc); TL06 R107/STT 111 (trieu_chung_dau_hieu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('f6858393-ef73-5968-b109-60f469f2a936', 'kho_tho_khi_nam', 'Khó thở khi nằm (Orthopnea)', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Triệu chứng sung huyết phổi khi nằm đầu thấp (TL01 Bảng 3).', 'TL06 R8/STT 7 (kho_tho_khi_nam)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('dbb35cfc-0cf8-5fc0-ace7-b4b9132495e2', 'kho_tho_kich_phat_ve_dem', 'Cơn khó thở kịch phát về đêm (PND)', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Cơn khó thở đột ngột đánh thức người bệnh ban đêm (TL01 Bảng 3).', 'TL06 R9/STT 8 (kho_tho_kich_phat_ve_dem)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('35f96590-807f-5448-af94-5b0584b67bc3', 'met_moi', 'Mệt mỏi', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Mệt mỏi cơ năng do giảm cung lượng tim (TL01 Bảng 3).', 'TL06 R10/STT 9 (met_moi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('25e8b0b5-1b6a-5dc4-9d20-f7962af8bcd8', 'giam_kha_nang_gang_suc', 'Giảm khả năng gắng sức', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Giảm khả năng vận động thể lực hoặc tăng thời gian hồi phục (TL01 Bảng 3).', 'TL06 R11/STT 10 (giam_kha_nang_gang_suc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3dc51dcb-e37d-5056-b340-45cbc638ddac', 'phu_hai_chi_duoi', 'Phù hai chi dưới (cơ năng)', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Sưng/phù mắt cá chân hoặc hai chân do người bệnh ghi nhận.', 'TL06 R12/STT 11 (phu_hai_chi_duoi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a768cbca-16ed-5214-a7e5-359606f06031', 'tang_can_nhanh', 'Tăng cân nhanh', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu giữ nước tiến triển (> 2 kg/tuần theo TL01 Bảng 3).', 'TL06 R13/STT 12 (tang_can_nhanh)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2cd0ff9d-2835-54ac-aced-302304306ad5', 'dau_nguc', 'Đau ngực', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Đau ngực gợi ý thiếu máu cơ tim hoặc bệnh mạch vành kèm theo.', 'TL06 R14/STT 13 (dau_nguc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('d2c7e4e0-f942-5dcd-9bfb-a2002e635ed3', 'hoi_hop', 'Hồi hộp, đánh trống ngực', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Triệu chứng gợi ý rối loạn nhịp tim.', 'TL06 R15/STT 14 (hoi_hop)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('91da2089-39d9-57be-9f87-bfefdac357a9', 'ngat', 'Ngất hoặc tiền sử ngất', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ngất do rối loạn nhịp, hẹp van tim hoặc hạ huyết áp tư thế.', 'TL06 R16/STT 15 (ngat); TL06 R188/STT 192 (tien_su_te_nga_ngat)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('691b1ac3-3915-52b8-b765-d937c338b47a', 'lu_lan_sang', 'Lú lẫn hoặc sảng', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Biểu hiện suy tim không điển hình ở người cao tuổi (TL02 Mục 2.1).', 'TL06 R17/STT 16 (lu_lan_sang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('5eb5ccb5-6980-597f-9f70-8352b9ba6975', 'te_nga', 'Té ngã hoặc tiền sử té ngã', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Biểu hiện không điển hình ở người cao tuổi và nguy cơ khi dùng thuốc.', 'TL06 R18/STT 17 (te_nga); TL06 R188/STT 192 (tien_su_te_nga_ngat)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('80192ec2-7569-587e-8e31-310464bea9d2', 'chan_an', 'Chán ăn', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Biểu hiện không điển hình ở người cao tuổi hoặc suy tim sung huyết.', 'TL06 R19/STT 18 (chan_an)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('91b0c4e9-14da-5e8f-91bd-b69482daec6c', 'mat_ngu', 'Mất ngủ', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Mất ngủ hoặc kích thích về đêm ở người cao tuổi (TL02 Mục 2.1).', 'TL06 R20/STT 19 (mat_ngu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('515a7beb-6424-5d66-84a8-2645b376c193', 'giam_van_dong', 'Giảm vận động', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Suy giảm khả năng vận động ở người cao tuổi (TL02 Mục 2.1).', 'TL06 R21/STT 20 (giam_van_dong)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e848869f-cf00-5a84-8978-f7653c7afbd3', 'giam_kha_nang_tu_cham_soc', 'Giảm khả năng tự chăm sóc', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Suy giảm khả năng sinh hoạt độc lập (TL02 Mục 2.1).', 'TL06 R22/STT 21 (giam_kha_nang_tu_cham_soc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('7b160361-acb0-5599-a565-97ce33f4b615', 'suy_giam_chuc_nang_khong_giai_thich', 'Suy giảm chức năng không giải thích được', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Biểu hiện khởi phát suy tim kín đáo ở người cao tuổi.', 'TL06 R23/STT 22 (suy_giam_chuc_nang_khong_giai_thich)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('66f54ba3-cb1c-510d-ba02-6c4b2f68c4e7', 'thay_doi_trieu_chung', 'Diễn biến thay đổi triệu chứng', 'trieu_chung_dien_bien', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Đánh giá xu hướng triệu chứng khi tái khám/theo dõi.', 'TL06 R77/STT 81 (thay_doi_trieu_chung)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('0ba20ca4-592a-5a46-9faf-7e66a2337912', 'nyha_hien_tai', 'Phân độ chức năng NYHA hiện tại', 'trieu_chung_dien_bien', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Phân độ suy tim theo Hội Tim New York (TL01 Bảng 2).', 'TL06 R79/STT 83 (thay_doi_nyha); TL06 R149/STT 153 (nyha)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('c240a5e9-11e2-5872-9e53-bb7625d44f80', 'nhu_cau_tang_lieu_loi_tieu', 'Nhu cầu tăng liều lợi tiểu gần đây', 'trieu_chung_dien_bien', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu gợi ý suy tim diễn biến xấu hoặc ứ dịch tái phát.', 'TL06 R82/STT 86 (nhu_cau_tang_lieu_loi_tieu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3f227d05-a518-561e-99f9-cd9ae90d2997', 'thay_doi_can_nang_kg', 'Mức thay đổi cân nặng', 'trieu_chung_dien_bien', 'number', 'kg', 'can_xac_nhan', 'visit_value', false, -50, 50, NULL, 'Chờ xác nhận khung thời gian chuẩn với nhóm AI (Q-AI-16).', 'TL06 R78/STT 82 (thay_doi_can_nang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ac9f9bcc-52d3-55db-9e2d-a7b83b42b92c', 'thay_doi_can_nang_khoang_thoi_gian', 'Khoảng thời gian theo dõi thay đổi cân nặng', 'trieu_chung_dien_bien', 'integer', 'ngày', 'can_xac_nhan', 'visit_value', false, 1, 365, NULL, 'Chờ xác nhận mốc 3–7 ngày hay giữa hai lượt khám (Q-AI-16).', 'TL06 R78/STT 82 (thay_doi_can_nang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ff7258a6-6c28-5834-a841-228e81b5b89b', 'thay_doi_nyha', 'Thay đổi phân độ NYHA', 'trieu_chung_dien_bien', 'single_choice', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ xác nhận là phân độ tĩnh I–IV hay chiều thay đổi (Q-AI-17).', 'TL06 R79/STT 83 (thay_doi_nyha)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('d040189c-1f1c-5e9e-a6bb-87734d1cf3e6', 'so_lan_cap_cuu_nhap_vien', 'Số lần cấp cứu / nhập viện vì suy tim', 'trieu_chung_dien_bien', 'integer', 'lần', 'can_xac_nhan', 'visit_value', false, 0, 100, NULL, 'Cho phép nhập 0 hợp lệ; chờ xác nhận cửa sổ 6 hay 12 tháng (Q-AI-19).', 'TL06 R81/STT 85 (so_lan_cap_cuu_nhap_vien)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a8822ab3-3f8f-5ea2-af96-d94932cd4330', 'tinh_trang_worsening_decompensated', 'Tình trạng worsening / decompensated', 'trieu_chung_dien_bien', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ xác nhận danh mục phân loại của Model 3 (Q-AI-25).', 'TL06 R150/STT 154 (worsening_decompensated)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('87be28ab-1899-5738-94ba-79c0a26f7ec9', 'chieu_cao_cm', 'Chiều cao', 'sinh_ton_kham', 'number', 'cm', 'mvp', 'visit_value', false, 50, 250, NULL, 'Đo chiều cao (cm), không chấp nhận giá trị 0.', 'TL06 R4/STT 3 (chieu_cao)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8e5d891f-c0db-528c-9875-568adaa2837c', 'can_nang_kg', 'Cân nặng hiện tại', 'sinh_ton_kham', 'number', 'kg', 'mvp', 'visit_value', false, 15, 250, NULL, 'Cân nặng tại lượt khám (kg), không tự chép từ lượt cũ.', 'TL06 R5/STT 4 (can_nang); TL06 R190/STT 194 (dinh_duong_can_nang_sarcopenia)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('81d6bc40-74fd-5b35-a9d2-480d4a499937', 'bmi', 'Chỉ số khối cơ thể (BMI)', 'sinh_ton_kham', 'number', 'kg/m²', 'mvp', 'computed', true, 10, 80, NULL, 'Tự động tính từ chiều cao và cân nặng cùng lượt; NULL nếu thiếu một trong hai.', 'TL06 R6/STT 5 (bmi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('76142158-0458-58ee-a5b7-41f6eb881c57', 'huyet_ap_tam_thu', 'Huyết áp tâm thu', 'sinh_ton_kham', 'integer', 'mmHg', 'mvp', 'orthostatic_bp', false, 40, 300, NULL, 'Lưu trong bảng lặp visit_orthostatic_bp.systolic kèm tư thế và thời điểm.', 'TL06 R24/STT 23 (ha_t_the_nam_ngoi); TL06 R25/STT 24 (ha_t_the_dung); TL06 R152/STT 156 (ha_treatment); TL06 R165/STT 169 (nguy_co_te_nga_hha); +1 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('c16244e4-463c-52ca-8f3a-fce1d6f9a8d4', 'huyet_ap_tam_truong', 'Huyết áp tâm trương', 'sinh_ton_kham', 'integer', 'mmHg', 'mvp', 'orthostatic_bp', false, 20, 200, NULL, 'Lưu trong bảng lặp visit_orthostatic_bp.diastolic kèm tư thế và thời điểm.', 'TL06 R24/STT 23 (ha_t_the_nam_ngoi); TL06 R25/STT 24 (ha_t_the_dung); TL06 R152/STT 156 (ha_treatment); TL06 R165/STT 169 (nguy_co_te_nga_hha); +1 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('95c3e0e5-3ea8-5595-bfc1-2363f3c5373b', 'thoi_diem_do_ha', 'Thời điểm đo huyết áp', 'sinh_ton_kham', 'text', NULL, 'mvp', 'orthostatic_bp', false, NULL, NULL, NULL, 'Lưu dạng timestamptz tại visit_orthostatic_bp.measured_at.', 'TL06 R24/STT 23 (ha_t_the_nam_ngoi); TL06 R25/STT 24 (ha_t_the_dung); TL06 R152/STT 156 (ha_treatment); TL06 R184/STT 188 (ha_nam_ngoi_dung)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a64408d9-2bec-5e72-bd49-25709f60b54a', 'tu_the_do_ha', 'Tư thế đo huyết áp', 'sinh_ton_kham', 'single_choice', NULL, 'mvp', 'orthostatic_bp', false, NULL, NULL, NULL, 'Lưu trong bảng lặp visit_orthostatic_bp.position.', 'TL06 R24/STT 23 (ha_t_the_nam_ngoi); TL06 R25/STT 24 (ha_t_the_dung); TL06 R152/STT 156 (ha_treatment); TL06 R165/STT 169 (nguy_co_te_nga_hha); +1 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('08e64d3e-62ec-5951-a020-98edbaa7756a', 'mach', 'Mạch / Tần số tim', 'sinh_ton_kham', 'integer', 'lần/phút', 'mvp', 'visit_value', false, 20, 300, NULL, 'Tần số tim khi khám lâm sàng (lần/phút).', 'TL06 R26/STT 25 (mach); TL06 R153/STT 157 (mach_treatment); TL06 R185/STT 189 (nhip_tim_ecg)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('03e518a5-ce73-58fb-86e6-f28f2d1c30ab', 'nhip_tho', 'Nhịp thở', 'sinh_ton_kham', 'integer', 'lần/phút', 'mvp', 'visit_value', false, 4, 80, NULL, 'Tần số hô hấp (lần/phút).', 'TL06 R27/STT 26 (nhip_tho)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('4b48b30f-15e3-5098-821e-5c4641938dd4', 'spo2', 'Độ bão hòa oxy máu ngoại vi (SpO₂)', 'sinh_ton_kham', 'number', '%', 'mvp', 'visit_value', false, 30, 100, NULL, 'Giá trị SpO₂ (%) trong giới hạn sinh lý 30–100%.', 'TL06 R28/STT 27 (spo2); TL06 R154/STT 158 (spo2_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a0f49c79-5167-5f5b-a164-6159e26392b9', 'tinh_mach_co_noi', 'Tĩnh mạch cổ nổi', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu thực thể tăng áp lực tĩnh mạch trung tâm (TL01 Bảng 3).', 'TL06 R29/STT 28 (tinh_mach_co_noi); TL06 R107/STT 111 (trieu_chung_dau_hieu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('6a295959-0f95-5691-ae1b-ecab36ae09a3', 'phan_hoi_gan_tinh_mach_co', 'Phản hồi gan – tĩnh mạch cổ dương tính', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu thực thể đặc hiệu của sung huyết hệ thống (TL01 Bảng 3).', 'TL06 R30/STT 29 (phan_hoi_gan_tinh_mach_co)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('428c9f96-2b22-5834-abbe-e2ceaed8c564', 'tieng_tim_t3', 'Tiếng tim T3 (ngựa phi)', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu thực thể đặc hiệu khi nghe tim (TL01 Bảng 3).', 'TL06 R31/STT 30 (tieng_tim_t3)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3d7d2ef8-ec36-5bcc-943a-c7f61aa6d142', 'ran_am_phoi', 'Ran ẩm ở phổi', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu ứ dịch phế nang / sung huyết phổi (TL01 Bảng 3).', 'TL06 R32/STT 31 (ran_am_phoi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8a53e4a6-3e55-533b-8658-cf63290c4dc4', 'phu_ngoai_bien', 'Phù ngoại biên (khám thực thể)', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Phù mắt cá, cẳng chân, bìu khi bác sĩ khám thực thể.', 'TL06 R33/STT 32 (phu_ngoai_bien); TL06 R107/STT 111 (trieu_chung_dau_hieu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('618e194c-293f-5c10-9cc6-dea4b18ffee4', 'gan_to', 'Gan to', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu sung huyết tĩnh mạch hệ thống (TL01 Bảng 3).', 'TL06 R34/STT 33 (gan_to)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('d1305822-713d-501b-986e-0d3eb3aa361f', 'co_truong', 'Cổ trướng', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Dấu hiệu sung huyết hệ thống nặng (TL01 Bảng 3).', 'TL06 R35/STT 34 (co_truong)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('06725da5-314f-5296-9a37-eb89c085254a', 'giam_tuoi_mau_ngoai_vi', 'Dấu hiệu giảm tưới máu ngoại vi', 'sinh_ton_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Đầu chi lạnh, ẩm, mạch nhanh nhỏ, thiểu niệu.', 'TL06 R36/STT 35 (giam_tuoi_mau_ngoai_vi); TL06 R151/STT 155 (sung_huyet_tuoi_mau)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('510091f7-b964-51ab-820d-1da85eeadcbe', 'tinh_trang_sung_huyet', 'Kết luận tình trạng sung huyết lâm sàng', 'sinh_ton_kham', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ xác nhận cần ô tổng hợp riêng ngoài 8 dấu hiệu thực thể hay không (Q-AI-25).', 'TL06 R151/STT 155 (sung_huyet_tuoi_mau)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('b50ba240-e677-5fe9-bd04-76efd9cfedc1', 'ts_benh_mach_vanh_nmct', 'Bệnh mạch vành / Nhồi máu cơ tim', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Cờ 3 trạng thái tiền sử/nguyên nhân bệnh mạch vành (chi tiết mức hẹp tách riêng).', 'TL06 R44/STT 45 (benh_mach_vanh_nhoi_mau_co_tim); TL06 R161/STT 165 (benh_dong_mac_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8ad8e55d-93ec-5eb8-9f5c-f93abcd8ecc7', 'ts_dai_thao_duong', 'Đái tháo đường', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc ảnh hưởng ưu tiên điều trị SGLT2i.', 'TL06 R45/STT 46 (dai_thao_duong); TL06 R111/STT 115 (benh_dong_mac_lab); TL06 R161/STT 165 (benh_dong_mac_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('532b16a9-13a5-5be2-8bcf-d49956053e43', 'ts_beo_phi', 'Béo phì (ghi nhận lâm sàng)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Tiền sử béo phì lưu tách riêng với chỉ số BMI tự tính.', 'TL06 R46/STT 47 (beo_phi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('49687dc7-7181-5353-82fd-74959503587f', 'ts_benh_than_man', 'Bệnh thận mạn (CKD)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc ảnh hưởng chỉnh liều RAASi/MRA/Digoxin.', 'TL06 R47/STT 48 (benh_than_man); TL06 R111/STT 115 (benh_dong_mac_lab); TL06 R161/STT 165 (benh_dong_mac_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07');
INSERT INTO public.field_definition (id, code, label_vi, section_code, data_type, canonical_unit, scope_status, storage_level, is_calculated, min_value, max_value, validation_rule, help_text, source_ref, created_at, updated_at) VALUES
	('d8992296-2a89-5bf5-bae7-636ead74f2ca', 'ts_hoa_tri_thuoc_doc_tim', 'Tiền sử hóa trị / thuốc độc tim', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Yếu tố nguy cơ gây bệnh cơ tim do hóa chất/thuốc.', 'TL06 R48/STT 49 (tien_su_hoa_tri_thuoc_doc_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('c74576ef-79e8-547f-81d5-fd2514df182f', 'ts_benh_co_tim_cau_truc', 'Tiền sử bệnh cơ tim / tim cấu trúc', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Tiền sử bất thường cấu trúc tim đã biết.', 'TL06 R49/STT 50 (tien_su_benh_co_tim_cau_truc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2b3ef450-40bb-583d-ac9d-3d84b1af60bd', 'ts_tang_huyet_ap', 'Tăng huyết áp', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Yếu tố nguy cơ và nguyên nhân thường gặp gây suy tim.', 'TL06 R50/STT 52 (tang_huyet_ap_nguyen_nhan)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3081821e-efa4-5083-ac2e-813206605005', 'ts_benh_van_tim', 'Bệnh van tim', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Nguyên nhân hoặc bệnh lý tại van tim.', 'TL06 R51/STT 53 (benh_van_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('b9d7409d-eb01-552d-b929-46f1d42601d9', 'ts_rung_nhi_roi_loan_nhip', 'Rung nhĩ / Rối loạn nhịp khác', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Nguyên nhân/yếu tố thúc đẩy và bệnh đồng mắc thường gặp.', 'TL06 R52/STT 54 (rung_nhi_roi_loan_nhip); TL06 R161/STT 165 (benh_dong_mac_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('daa08db7-f85a-5918-ae72-96bfe4fb8d81', 'ts_benh_co_tim', 'Bệnh cơ tim (giãn, phì đại, hạn chế...)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Nguyên nhân bệnh cơ tim nguyên phát hoặc thứ phát.', 'TL06 R53/STT 55 (benh_co_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('159dd9b4-6356-525e-8f30-d4793a877089', 'ts_amyloidosis_tim', 'Bệnh cơ tim Amyloid (Amyloidosis tim)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Chọn Chưa rõ nếu chưa thăm dò chuyên sâu (TL01 Bảng 5).', 'TL06 R54/STT 56 (amyloidosis_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e8fd0d75-6878-5aec-8cd4-6c95994951ee', 'ts_viem_co_tim', 'Viêm cơ tim', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Nguyên nhân hoặc yếu tố thúc đẩy suy tim.', 'TL06 R55/STT 57 (viem_co_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('16c88750-c75d-5dc5-b596-141a6a5d0187', 'ts_thuoc_doc_chat', 'Suy tim do thuốc hoặc độc chất', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Nguyên nhân do rượu, chất kích thích hoặc độc chất.', 'TL06 R56/STT 58 (thuoc_doc_chat)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8aac6c31-d15b-56be-a6ad-ac347ccae8c3', 'ts_takotsubo', 'Bệnh cơ tim Takotsubo', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Chọn Chưa rõ nếu chưa loại trừ mạch vành.', 'TL06 R57/STT 59 (takotsubo)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('f54ede28-e925-5449-88f7-0f0c7940a2f0', 'ts_benh_noi_tiet_chuyen_hoa', 'Bệnh nội tiết – chuyển hóa', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Cường giáp, suy giáp, suy thượng thận hoặc rối loạn chuyển hóa.', 'TL06 R58/STT 60 (benh_noi_tiet_chuyen_hoa)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('54a49627-29d0-5a26-b50f-a4bba572771b', 'ts_suy_tim_cung_luong_cao', 'Suy tim cung lượng cao', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Suy tim do thiếu máu nặng, cường giáp, thông động–tĩnh mạch.', 'TL06 R59/STT 61 (suy_tim_cung_luong_cao)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('adcdecf0-c0fd-5d20-ab9b-249c3d7a9464', 'ts_copd', 'Bệnh phổi tắc nghẽn mạn tính (COPD)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc cần phân biệt khó thở tim với khó thở phổi.', 'TL06 R60/STT 64 (copd); TL06 R111/STT 115 (benh_dong_mac_lab); TL06 R161/STT 165 (benh_dong_mac_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('858fb830-99c6-5693-b36a-69451cb1c4a3', 'ts_thieu_mau', 'Thiếu máu', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc thường gặp ở người cao tuổi suy tim.', 'TL06 R61/STT 65 (thieu_mau); TL06 R111/STT 115 (benh_dong_mac_lab)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('0315dc5e-decc-5637-a1b9-dfa2478004e0', 'ts_benh_gan', 'Bệnh gan', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc ảnh hưởng chuyển hóa thuốc và phù/cổ trướng.', 'TL06 R62/STT 66 (benh_gan)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a0f1e38b-0834-5c27-b14d-ad280562c5f1', 'ts_roi_loan_tuyen_giap', 'Rối loạn tuyến giáp', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Yếu tố thúc đẩy rối loạn nhịp và suy tim.', 'TL06 R63/STT 67 (roi_loan_tuyen_giap)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e2c29158-9a56-5eae-81dc-0e0cbcf1e37c', 'ts_sa_sut_tri_tue', 'Sa sút trí tuệ', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ảnh hưởng tuân thủ điều trị và tự chăm sóc ở người cao tuổi.', 'TL06 R64/STT 68 (sa_sut_tri_tue)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3c7003ce-a478-5df2-bf15-94bb4d2ab90d', 'ts_tram_cam', 'Trầm cảm', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc ảnh hưởng chất lượng sống và tuân thủ thuốc.', 'TL06 R65/STT 69 (tram_cam)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('678277c9-23ae-5583-8d1c-ddff0ac5dc26', 'ts_benh_mach_mau_nao', 'Bệnh mạch máu não (đột quỵ / TIA)', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Bệnh đồng mắc tim mạch – thần kinh.', 'TL06 R66/STT 70 (benh_mach_mau_nao)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('0b21dc12-7d72-59b4-92d4-795256ce3820', 'ts_ung_thu', 'Ung thư', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Liên quan tiên lượng và tiền sử điều trị độc tim.', 'TL06 R67/STT 71 (ung_thu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('1484fb07-fa20-51b3-a744-b76133efcba7', 'ts_benh_mach_vanh_chi_tiet', 'Chi tiết mức độ hẹp / can thiệp ĐMV', 'benh_su_dong_mac', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Câu hỏi treo TL06 R44: chờ chốt văn bản hay cấu trúc (Q-AI-07).', 'TL06 R44/STT 45 (benh_mach_vanh_nhoi_mau_co_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('dd0f7c69-6b48-5861-9d0f-fb86354dc185', 'ts_thiet_bi_cay_ghep_chong_chi_dinh_mri', 'Thiết bị cấy ghép và chống chỉ định MRI', 'benh_su_dong_mac', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh sách lựa chọn từ nhóm AI (Q-AI-24).', 'TL06 R114/STT 118 (thiet_bi_cay_ghep)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('93f04340-e597-5be4-8fa4-0cf540d57bbf', 'thuoc_ghi_nhan', 'Danh sách thuốc đang sử dụng', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, NULL, 'Lưu dạng bản ghi lặp trong bảng visit_medication (thuốc kê đơn & OTC/TPCN/YHCT).', 'TL06 R68/STT 72 (danh_sach_thuoc); TL06 R112/STT 116 (thuoc_dang_su_dung_lab); TL06 R159/STT 163 (thuoc_lieu_tuan_thu); TL06 R177/STT 181 (don_thuoc_moi); +1 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('60838194-7c49-5468-954d-8583525ca985', 'so_luong_thuoc_dong_thoi', 'Số lượng thuốc sử dụng đồng thời', 'thuoc_di_ung', 'integer', 'thuốc', 'mvp', 'computed', true, 0, 50, NULL, 'Tự động đếm từ bảng visit_medication với status=''active''.', 'TL06 R69/STT 73 (da_thuoc); TL06 R179/STT 183 (so_luong_thuoc_dong_thoi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('25807e9e-4b9b-5e8a-8908-5388d2a4f35d', 'di_ung_adr', 'Dị ứng thuốc, ADR và không dung nạp', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, NULL, 'Lưu dạng bản ghi lặp trong bảng visit_allergy.', 'TL06 R113/STT 117 (di_ung_thuoc_can_quang); TL06 R160/STT 164 (khong_dung_nap_thuoc); TL06 R180/STT 184 (di_ung_phan_ung_co_hai)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('26142240-f585-5487-adbf-bfc16b46475d', 'di_ung_thuoc_can_quang', 'Dị ứng thuốc cản quang', 'thuoc_di_ung', 'boolean', NULL, 'mvp', 'allergy', false, NULL, NULL, NULL, 'Ghi nhận trong visit_allergy với agent_category=''contrast_media''.', 'TL06 R113/STT 117 (di_ung_thuoc_can_quang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('53a014c1-65ff-5099-90f9-699c3d59e037', 'co_da_thuoc', 'Cờ tình trạng đa thuốc', 'thuoc_di_ung', 'boolean', NULL, 'can_xac_nhan', 'computed', true, NULL, NULL, NULL, 'Chờ nhóm AI chốt ngưỡng >=4 hay >=5 thuốc và quy tắc đếm OTC (Q-AI-14).', 'TL06 R69/STT 73 (da_thuoc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('364197bf-2007-55f1-80b7-2e843e318dc6', 'thuoc_muc_do_tuan_thu', 'Mức độ tuân thủ dùng thuốc', 'thuoc_di_ung', 'text', NULL, 'can_xac_nhan', 'medication', false, NULL, NULL, NULL, 'Chờ nhóm AI chốt thang tuân thủ và vị trí gắn theo thuốc hay lượt (Q-AI-25).', 'TL06 R159/STT 163 (thuoc_lieu_tuan_thu)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a5036b67-843e-5bd0-8341-aa50e7ccdd8b', 'cls_ecg_ket_luan', 'Kết quả đọc Điện tâm đồ (ECG 12 chuyển đạo)', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Nhịp tim, rung nhĩ, QRS, block, QTc lưu tại visit_lab_result.value_text.', 'TL06 R70/STT 74 (ecg_12_chuyen_dao); TL06 R109/STT 113 (xet_nghiem_da_co); TL06 R185/STT 189 (nhip_tim_ecg)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('f9d40c98-a4cc-565b-a2f8-ee897fdf1300', 'cls_ecg_thoi_diem', 'Thời điểm đo ECG', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Lưu dạng timestamptz tại visit_lab_result.measured_at.', 'TL06 R70/STT 74 (ecg_12_chuyen_dao); TL06 R185/STT 189 (nhip_tim_ecg)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('13298908-40d3-5891-8a9a-2f70a9ef0ad0', 'cls_bnp', 'Xét nghiệm BNP', 'can_lam_sang', 'number', 'pg/mL', 'mvp', 'lab_result', false, 0, 50000, NULL, 'Tách riêng khỏi NT-proBNP; lưu ở visit_lab_result kèm đơn vị và thời điểm.', 'TL06 R71/STT 75 (bnp_ntprobnp); TL06 R109/STT 113 (xet_nghiem_da_co); TL06 R156/STT 160 (bnp_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('4ae36d03-1c2d-5438-9865-aa137dd8c993', 'cls_don_vi', 'Đơn vị xét nghiệm cận lâm sàng', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Thuộc tính unit bắt buộc trên mọi bản ghi số của visit_lab_result.', 'TL06 R71/STT 75 (bnp_ntprobnp); TL06 R72/STT 76 (troponin); TL06 R75/STT 79 (creatinin_egfr); TL06 R76/STT 80 (dien_giai); +6 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('c632fdaf-9a99-5d20-8988-262a7edb16bc', 'cls_nt_probnp', 'Xét nghiệm NT-proBNP', 'can_lam_sang', 'number', 'pg/mL', 'mvp', 'lab_result', false, 0, 200000, NULL, 'Tách riêng khỏi BNP; lưu ở visit_lab_result kèm đơn vị và thời điểm.', 'TL06 R71/STT 75 (bnp_ntprobnp); TL06 R109/STT 113 (xet_nghiem_da_co); TL06 R156/STT 160 (bnp_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a1ddd615-e7d8-51fa-a43c-da227ad37652', 'cls_thoi_diem', 'Thời điểm thực hiện / lấy mẫu CLS', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Lưu dạng timestamptz tại visit_lab_result.measured_at.', 'TL06 R71/STT 75 (bnp_ntprobnp); TL06 R72/STT 76 (troponin); TL06 R75/STT 79 (creatinin_egfr); TL06 R76/STT 80 (dien_giai); +6 dòng khác', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('aa3b2f8c-8180-587c-9b87-b2c2b5485589', 'cls_troponin', 'Xét nghiệm Troponin', 'can_lam_sang', 'number', 'ng/L', 'mvp', 'lab_result', false, 0, 100000, NULL, 'Lưu ở visit_lab_result.value_num kèm đơn vị và thời điểm.', 'TL06 R72/STT 76 (troponin)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('45837d96-35bc-5120-9d20-509511dc73d3', 'cls_troponin_loai', 'Loại xét nghiệm Troponin', 'can_lam_sang', 'single_choice', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Lưu ở visit_lab_result.lab_subtype.', 'TL06 R72/STT 76 (troponin)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('28ffd661-6e7b-5883-98b6-4da9d90d043d', 'cls_lvef', 'Phân suất tống máu thất trái (LVEF)', 'can_lam_sang', 'number', '%', 'mvp', 'lab_result', false, 5, 95, NULL, 'Tách số thực LVEF (%) khỏi văn bản kết luận siêu âm tim; hỗ trợ nhiều mốc thời gian.', 'TL06 R73/STT 77 (sieu_am_tim_ef); TL06 R109/STT 113 (xet_nghiem_da_co); TL06 R155/STT 159 (ef_hien_tai)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('341e763a-76c1-51db-b5fd-afa6a0344c9e', 'cls_sieu_am_tim_ket_luan', 'Kết luận siêu âm tim', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Mô tả cấu trúc buồng tim, van tim, tâm trương, ALĐMP tại visit_lab_result.value_text.', 'TL06 R73/STT 77 (sieu_am_tim_ef)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('11c5bc8e-7100-5f08-833e-a631b47ccaf0', 'cls_sieu_am_tim_thoi_diem', 'Thời điểm siêu âm tim', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Lưu dạng timestamptz tại visit_lab_result.measured_at.', 'TL06 R73/STT 77 (sieu_am_tim_ef); TL06 R155/STT 159 (ef_hien_tai)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('f73ecfdc-7d2a-5ecd-8fbc-1688bc0b6d60', 'cls_xquang_ket_luan', 'Kết quả X-quang tim phổi', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Bóng tim to, ứ huyết phổi, tràn dịch màng phổi lưu tại visit_lab_result.value_text.', 'TL06 R74/STT 78 (xquang_tim_phoi); TL06 R109/STT 113 (xet_nghiem_da_co)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('afc12a73-8745-53ee-a819-ed5764154db3', 'cls_xquang_thoi_diem', 'Thời điểm chụp X-quang tim phổi', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, NULL, 'Lưu dạng timestamptz tại visit_lab_result.measured_at.', 'TL06 R74/STT 78 (xquang_tim_phoi)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e4845f99-e3c8-5263-87e6-cd7f23d2496d', 'cls_creatinin', 'Creatinin huyết thanh', 'can_lam_sang', 'number', 'umol/L', 'mvp', 'lab_result', false, 10, 3000, NULL, 'Tách riêng khỏi eGFR; bắt buộc đơn vị (umol/L hoặc mg/dL) trong visit_lab_result.', 'TL06 R75/STT 79 (creatinin_egfr); TL06 R110/STT 114 (chuc_nang_than_gan_dien_giai); TL06 R157/STT 161 (creatinin_egfr_treatment); TL06 R181/STT 185 (creatinin_egfr_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('92847c23-e430-52cb-9de6-4abda9d7bc27', 'cls_egfr', 'Mức lọc cầu thận ước tính (eGFR)', 'can_lam_sang', 'number', 'mL/phút/1.73m²', 'mvp', 'lab_result', false, 1, 200, NULL, 'Tách riêng khỏi Creatinin; lưu ở visit_lab_result.', 'TL06 R75/STT 79 (creatinin_egfr); TL06 R110/STT 114 (chuc_nang_than_gan_dien_giai); TL06 R157/STT 161 (creatinin_egfr_treatment); TL06 R181/STT 185 (creatinin_egfr_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e17fa29e-7803-56c5-89a1-018c9222a39c', 'cls_clo', 'Clo máu (Cl-)', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'lab_result', false, 60, 150, NULL, 'Bổ sung từ XLS bộ điện giải; lưu ở visit_lab_result.', 'TL06 R76/STT 80 (dien_giai); TL06 R182/STT 186 (kali_natri_dien_giai_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('96d1b6b1-8474-5f12-a2e9-70c099b81d42', 'cls_kali', 'Kali máu (K+)', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'lab_result', false, 1.0, 10.0, NULL, 'Lưu ở visit_lab_result kèm đơn vị và thời điểm.', 'TL06 R76/STT 80 (dien_giai); TL06 R110/STT 114 (chuc_nang_than_gan_dien_giai); TL06 R158/STT 162 (kali_natri_gan); TL06 R182/STT 186 (kali_natri_dien_giai_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('37cb154e-7413-5e1b-b640-269fedaf41e3', 'cls_natri', 'Natri máu (Na+)', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'lab_result', false, 90, 190, NULL, 'Lưu ở visit_lab_result kèm đơn vị và thời điểm.', 'TL06 R76/STT 80 (dien_giai); TL06 R110/STT 114 (chuc_nang_than_gan_dien_giai); TL06 R158/STT 162 (kali_natri_gan); TL06 R182/STT 186 (kali_natri_dien_giai_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('79bb27e6-8617-54a1-92f8-a4c447a89fc8', 'thay_doi_bnp_ntprobnp_ef', 'Biến thiên BNP/NT-proBNP và EF', 'can_lam_sang', 'number', '%', 'can_xac_nhan', 'computed', true, -100, 10000, NULL, 'Chờ chốt cách tính chênh lệch hay truyền chuỗi thời gian từ visit_lab_result (Q-AI-18).', 'TL06 R80/STT 84 (thay_doi_bnp_ntprobnp)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('19829bf3-27e0-59b8-bd0c-3634a44b7714', 'cls_chuc_nang_gan', 'Kết quả chức năng gan', 'can_lam_sang', 'text', NULL, 'can_xac_nhan', 'lab_result', false, NULL, NULL, NULL, 'Chờ chốt danh mục chỉ số thành phần (AST, ALT, Bilirubin, Albumin) và đơn vị (Q-AI-21).', 'TL06 R110/STT 114 (chuc_nang_than_gan_dien_giai); TL06 R158/STT 162 (kali_natri_gan); TL06 R183/STT 187 (chuc_nang_gan_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8faac762-dd2b-5b28-9a2f-3b47ce982174', 'lao_khoa_tien_su_sang', 'Tiền sử sảng (Delirium)', 'lao_khoa', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Tiền sử từng có đợt sảng cấp tính ở người cao tuổi.', 'TL06 R39/STT 39 (tien_su_sang); TL06 R187/STT 191 (nhan_thuc_tien_su_sang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ab0ff0d1-de8b-5f4c-95af-e8a1742b7b08', 'lao_khoa_sarcopenia', 'Suy giảm khối cơ / lực cơ (Sarcopenia)', 'lao_khoa', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R42: Có / Không / Chưa đánh giá (value_state=''unknown'').', 'TL06 R42/STT 42 (sarcopenia); TL06 R166/STT 170 (dinh_duong_sarcopenia); TL06 R190/STT 194 (dinh_duong_can_nang_sarcopenia)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07');
INSERT INTO public.field_definition (id, code, label_vi, section_code, data_type, canonical_unit, scope_status, storage_level, is_calculated, min_value, max_value, validation_rule, help_text, source_ref, created_at, updated_at) VALUES
	('218c5eda-af09-59fc-bf95-8dedacf157b1', 'lao_khoa_tu_su_dung_thuoc', 'Khả năng tự sử dụng và quản lý thuốc', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R43.', 'TL06 R43/STT 43 (tu_su_dung_thuoc); TL06 R167/STT 171 (tu_quan_ly_thuoc); TL06 R189/STT 193 (kha_nang_nuot_tu_dung_thuoc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('627dcfcb-f93a-57a5-9a0f-b2a9374651d0', 'xh_co_nguoi_cham_soc', 'Có người chăm sóc hỗ trợ', 'lao_khoa', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Tách cờ Có/Không/Chưa rõ từ TL06 R83.', 'TL06 R83/STT 87 (nguoi_cham_soc); TL06 R167/STT 171 (tu_quan_ly_thuoc); TL06 R191/STT 195 (ho_tro_nguoi_cham_soc_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e2b25c8d-3689-5a91-8af3-283bf564e8ef', 'xh_quan_he_nguoi_cham_soc', 'Quan hệ người chăm sóc', 'lao_khoa', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ghi nhận quan hệ (vợ/chồng, con, điều dưỡng...) khi Có người chăm sóc.', 'TL06 R83/STT 87 (nguoi_cham_soc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('badab604-5d20-50b7-828d-9d350ff74005', 'xh_kha_nang_chi_tra', 'Khả năng chi trả', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R84.', 'TL06 R84/STT 88 (kha_nang_chi_tra); TL06 R116/STT 120 (muc_tieu_kha_nang_xet_nghiem); TL06 R192/STT 196 (chi_tra_tai_kham_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'xh_kha_nang_tai_kham', 'Khả năng tái khám', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R85.', 'TL06 R85/STT 89 (kha_nang_tai_kham); TL06 R192/STT 196 (chi_tra_tai_kham_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2c1d50ad-4da7-5c36-8b08-540e7256f6de', 'xh_kha_nang_mua_su_dung_thuoc', 'Khả năng mua và sử dụng thuốc', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R86.', 'TL06 R86/STT 90 (kha_nang_mua_su_dung_thuoc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'xh_ho_tro_gia_dinh', 'Mức độ hỗ trợ của gia đình', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Khớp TL06 R88.', 'TL06 R88/STT 92 (ho_tro_gia_dinh); TL06 R191/STT 195 (ho_tro_nguoi_cham_soc_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('233ff63e-af9d-5432-86c4-618c07d117fc', 'lao_khoa_frailty', 'Đánh giá suy yếu (Frailty)', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt thang đo CFS 1–9 vs Fried/FRAIL (Q-AI-01); tuyệt đối không tự bịa.', 'TL06 R37/STT 36 (frailty); TL06 R108/STT 112 (frailty_hop_tac_xet_nghiem); TL06 R162/STT 166 (frailty_treatment); TL06 R186/STT 190 (frailty_medsafety)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('b9452097-18b8-504b-b1a6-1a1b278daa55', 'lao_khoa_chuc_nang_nhan_thuc', 'Chức năng nhận thức', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt thang đo MMSE/MoCA/Mini-Cog hay phân loại lâm sàng (Q-AI-02).', 'TL06 R38/STT 38 (chuc_nang_nhan_thuc); TL06 R108/STT 112 (frailty_hop_tac_xet_nghiem); TL06 R163/STT 167 (nhan_thuc_treatment); TL06 R187/STT 191 (nhan_thuc_tien_su_sang)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2922f744-4462-5fc0-a081-e99447a11c77', 'lao_khoa_nguy_co_te_nga', 'Nguy cơ té ngã', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt công cụ đánh giá tại cơ sở (Q-AI-04).', 'TL06 R40/STT 40 (nguy_co_te_nga); TL06 R165/STT 169 (nguy_co_te_nga_hha)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('9c2fd5f2-125d-5a96-a9a4-8a48ded96d2f', 'lao_khoa_tinh_trang_dinh_duong', 'Tình trạng dinh dưỡng', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt thang MNA-SF hay phân loại định tính (Q-AI-05).', 'TL06 R41/STT 41 (tinh_trang_dinh_duong); TL06 R166/STT 170 (dinh_duong_sarcopenia); TL06 R190/STT 194 (dinh_duong_can_nang_sarcopenia)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('097ecb28-667e-5464-b772-d2f0afb307e1', 'xh_khoang_cach_co_so_y_te', 'Khoảng cách đến cơ sở y tế', 'lao_khoa', 'number', 'km', 'can_xac_nhan', 'visit_value', false, 0, 1000, NULL, 'Chờ chốt nhập số km hay phân nhóm Gần/Trung bình/Xa (Q-AI-20).', 'TL06 R87/STT 91 (khoang_cach_co_so_y_te)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('88b17e13-6690-5c15-94ec-f74466490049', 'kha_nang_hop_tac_xet_nghiem', 'Khả năng hợp tác thực hiện xét nghiệm', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh mục lựa chọn (Q-AI-24).', 'TL06 R108/STT 112 (frailty_hop_tac_xet_nghiem)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('10a89a5b-4edf-53ad-9634-a742c86626d6', 'kha_nang_gang_suc_tham_do_xam_lan', 'Khả năng chịu đựng nghiệm pháp gắng sức / xâm lấn', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh mục lựa chọn (Q-AI-24).', 'TL06 R115/STT 119 (kha_nang_gang_suc_tham_do)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('6f2d7f3f-caa4-5170-8794-0485b5e5bb69', 'kha_nang_thuc_hien_xet_nghiem', 'Khả năng thực hiện xét nghiệm tại cơ sở', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh mục lựa chọn (Q-AI-24).', 'TL06 R116/STT 120 (muc_tieu_kha_nang_xet_nghiem)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('88e58f1a-5dfa-541c-a175-02371250be7a', 'lao_khoa_adl_iadl', 'Khả năng thực hiện ADL/IADL', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Khuyết ở M1 TL06 nhưng có ở M3 R164; chờ chốt thang Katz/Barthel/Lawton (Q-AI-03).', 'TL06 R164/STT 168 (adl_iadl_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('6969a5bf-c330-597d-8a84-58de8fdfc958', 'lao_khoa_kha_nang_nuot', 'Khả năng nuốt', 'lao_khoa', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh sách lựa chọn từ Model 4 R189 (Q-AI-06).', 'TL06 R189/STT 193 (kha_nang_nuot_tu_dung_thuoc)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('3c70cdb8-2b39-5691-a19c-4431fb27f840', 'muc_tieu_dieu_tri', 'Mục tiêu điều trị ưu tiên', 'ghi_chu', 'multi_choice', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Kiểu multi_choice lưu tại visit_value_option (CR-W1-01); chờ chốt phạm vi MVP (Q-AI-25).', 'TL06 R116/STT 120 (muc_tieu_kha_nang_xet_nghiem); TL06 R168/STT 172 (muc_tieu_dieu_tri)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('34d18f70-403f-518d-923d-99ac3763fb69', 'chan_doan_stage_suy_tim', 'Giai đoạn suy tim (Stage A–D)', 'ghi_chu', 'single_choice', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ xác nhận bác sĩ tự nhập hay nhận từ Model 1 giai đoạn sau (Q-AI-25).', 'TL06 R146/STT 150 (stage_suy_tim)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e1682ea7-28dd-5846-93c0-8898d95229e5', 'chan_doan_kieu_hinh_ef', 'Kiểu hình suy tim theo EF', 'ghi_chu', 'single_choice', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ xác nhận bổ sung HFmrEF (41–49%) bị thiếu trong TL06 (Q-AI-11).', 'TL06 R147/STT 151 (ef_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('765dac8f-692c-54a5-b5cc-46ef785af1b5', 'chan_doan_nguyen_nhan_suy_tim', 'Nguyên nhân suy tim trước điều trị', 'ghi_chu', 'text', NULL, 'can_xac_nhan', 'visit_value', false, NULL, NULL, NULL, 'Chờ chốt danh mục nguyên nhân hay nhận từ Model 1 (Q-AI-25).', 'TL06 R148/STT 152 (nguyen_nhan_treatment)', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a51e7a6b-87f9-5714-a6d7-9cd20ee1b468', 'nhiet_do', 'Nhiệt độ', 'sinh_ton_kham', 'number', '°C', 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi nhiệt độ. Đơn vị °C. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('657c3bb7-a448-553d-a79e-3ae6fae6b592', 'ts_thuoc_la', 'Thuốc lá', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Thuốc lá: chọn Có hoặc Không; chọn Chưa rõ nếu chưa xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('a85508cc-f86e-5a9c-ac0f-4264c626aabd', 'ts_thuoc_la_ghi_chu', 'Ghi chú thuốc lá', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi chú thuốc lá. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('5c19be92-9cb3-529d-8615-a95dda0a6d8e', 'ts_thuoc_lao', 'Thuốc lào', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Thuốc lào: chọn Có hoặc Không; chọn Chưa rõ nếu chưa xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('fa4b9ed2-2eec-5129-b3cb-94ffb170be27', 'ts_thuoc_lao_ghi_chu', 'Ghi chú thuốc lào', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi chú thuốc lào. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('916c7801-e9c4-5d11-ba5f-b1253fb1bfea', 'ts_ruou_bia', 'Rượu bia', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Rượu bia: chọn Có hoặc Không; chọn Chưa rõ nếu chưa xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ec7fbdfd-7914-5bd5-9118-0cfbf75785c2', 'ts_ruou_bia_ghi_chu', 'Ghi chú rượu bia', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi chú rượu bia. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ce6ef154-62f1-58de-8934-f8aab15e5835', 'ts_chat_gay_nghien', 'Chất gây nghiện', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Chất gây nghiện: chọn Có hoặc Không; chọn Chưa rõ nếu chưa xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('7f580ca8-62ad-52e0-828b-2d07f19ec2ed', 'ts_chat_gay_nghien_ghi_chu', 'Ghi chú chất gây nghiện', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi chú chất gây nghiện. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('35a07946-9e60-5180-81d6-ebd60896951c', 'ts_khac', 'Tiền sử khác', 'benh_su_dong_mac', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Tiền sử khác: chọn Có hoặc Không; chọn Chưa rõ nếu chưa xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('68fbbd71-2322-50d2-9db7-3da9bfd826ef', 'ts_khac_ghi_chu', 'Ghi chú tiền sử khác', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": null}', 'Ghi chú tiền sử khác. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('aeb00a89-5905-5a39-b0e8-74ea0db9d058', 'cls_cong_thuc_mau', 'Công thức máu', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi kết quả công thức máu dạng chữ; chỉ lưu ghi chú, không dùng làm đầu vào workflow.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('113a532a-0c4a-5cd5-8e48-b284e0860fdc', 'cls_glucose', 'Glucose', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'lab_result', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi glucose. Đơn vị mmol/L. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ba736530-2608-574d-ac4a-55aa6c24a51b', 'cls_hba1c', 'HbA1c', 'can_lam_sang', 'number', '%', 'mvp', 'lab_result', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi hbA1c. Đơn vị %. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('b7ef517c-f7cb-50b3-b0e7-c8fc191111c5', 'cls_ferritin', 'Ferritin', 'can_lam_sang', 'number', 'ng/mL', 'mvp', 'lab_result', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi ferritin. Đơn vị ng/mL. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('c2bfba8a-2094-5478-8bf8-a1ce9f2d86c5', 'cls_tsat', 'TSAT', 'can_lam_sang', 'number', '%', 'mvp', 'lab_result', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi tSAT. Đơn vị %. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ac801863-1ef0-5f31-8809-ca49fa06d09a', 'cls_tsh', 'TSH', 'can_lam_sang', 'number', 'mIU/L', 'mvp', 'lab_result', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": null, "repeatGroup": "labResults"}', 'Ghi tSH. Đơn vị mIU/L. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e3f18aa7-487a-5881-b5af-8aba91bbac16', 'info_source', 'Nguồn cung cấp thông tin lâm sàng', 'ghi_chu', 'text', NULL, 'mvp', 'visit', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "infoSource", "repeatGroup": null}', 'Ghi nguồn cung cấp thông tin lâm sàng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('8e9914eb-c5db-5ea8-93b7-c67833e15c1f', 'clinical_note', 'Ghi chú lâm sàng bổ sung', 'ghi_chu', 'text', NULL, 'mvp', 'visit', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "clinicalNote", "repeatGroup": null}', 'Ghi chú lâm sàng bổ sung. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('f71d9026-44cb-5af2-9f4a-86511de1812c', 'cls_result_unit', 'Đơn vị của kết quả', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "unit", "repeatGroup": "labResults"}', 'Ghi đơn vị của kết quả. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('e07c2437-4dc3-5e24-80a2-a672dd4bc833', 'cls_result_measured_at', 'Thời điểm của kết quả', 'can_lam_sang', 'text', NULL, 'mvp', 'lab_result', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "measuredAt", "repeatGroup": "labResults"}', 'Ghi thời điểm của kết quả. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('011caaba-a854-5244-a912-4170574907f3', 'icd_code', 'Mã ICD-10', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'diagnosis', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "code", "repeatGroup": "diagnoses"}', 'Ghi mã ICD-10. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('caf516ac-9a53-58c0-ba40-8c770c65f922', 'icd_display', 'Tên chẩn đoán', 'benh_su_dong_mac', 'text', NULL, 'mvp', 'diagnosis', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "display", "repeatGroup": "diagnoses"}', 'Ghi tên chẩn đoán. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('0406531d-ac8d-55dd-88e2-9dbd67009ced', 'icd_role', 'Chẩn đoán chính/phụ', 'benh_su_dong_mac', 'single_choice', NULL, 'mvp', 'diagnosis', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "role", "repeatGroup": "diagnoses"}', 'Ghi chẩn đoán chính/phụ. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('5d7a9c25-9097-5cdc-bb02-0cea2a8f1b18', 'medication_list_state', 'Trạng thái danh sách thuốc', 'thuoc_di_ung', 'single_choice', NULL, 'mvp', 'visit', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "medicationListState", "repeatGroup": null}', 'Ghi trạng thái danh sách thuốc. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('208c82d5-48ac-5d67-a6af-78bf47008a1e', 'allergy_list_state', 'Trạng thái danh sách dị ứng', 'thuoc_di_ung', 'single_choice', NULL, 'mvp', 'visit', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "allergyListState", "repeatGroup": null}', 'Ghi trạng thái danh sách dị ứng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('53415d73-872e-5b0a-a5e7-d9da5f5032ad', 'diagnosis_list_state', 'Trạng thái danh sách ICD', 'benh_su_dong_mac', 'single_choice', NULL, 'mvp', 'visit', false, NULL, NULL, '{"locked": true, "system": true, "computed": false, "memberPath": "diagnosisListState", "repeatGroup": null}', 'Ghi trạng thái danh sách ICD. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('0db72e30-2f60-5efd-8be6-58cac4efa15c', 'ha_nhip_tim', 'Nhịp tim khi đo HA', 'sinh_ton_kham', 'integer', 'lần/phút', 'mvp', 'orthostatic_bp', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "heartRate", "repeatGroup": "orthostaticBp"}', 'Ghi nhịp tim khi đo HA. Đơn vị lần/phút. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('ab6fb875-4648-5250-af7a-62c96405ea08', 'ha_phut_sau_doi_tu_the', 'Phút sau đổi tư thế', 'sinh_ton_kham', 'integer', 'phút', 'mvp', 'orthostatic_bp', false, 0, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "minuteAfter", "repeatGroup": "orthostaticBp"}', 'Ghi phút sau đổi tư thế. Đơn vị phút. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07');
INSERT INTO public.field_definition (id, code, label_vi, section_code, data_type, canonical_unit, scope_status, storage_level, is_calculated, min_value, max_value, validation_rule, help_text, source_ref, created_at, updated_at) VALUES
	('db54c35c-b03c-5771-bf05-2cd2eeb955b1', 'thuoc_medicationgroup', 'Nhóm thuốc', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "medicationGroup", "repeatGroup": "medications"}', 'Ghi nhóm thuốc. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('fff9ed62-d249-5e4d-b29d-35c5d749c38d', 'thuoc_drugname', 'Tên thuốc', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "drugName", "repeatGroup": "medications"}', 'Ghi tên thuốc. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('78757ddb-fb4b-5630-b4e6-e4665eb9763f', 'thuoc_activeingredient', 'Hoạt chất', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "activeIngredient", "repeatGroup": "medications"}', 'Ghi hoạt chất. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('747e5df4-df8e-5e60-a860-47bfdf1f7e6d', 'thuoc_strength', 'Hàm lượng', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "strength", "repeatGroup": "medications"}', 'Ghi hàm lượng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('bfbba298-9342-5bd7-bcfa-35ee1dbd0669', 'thuoc_dose', 'Liều', 'thuoc_di_ung', 'number', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "dose", "repeatGroup": "medications"}', 'Ghi liều. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2bb3acdc-4077-5ded-abc2-c1d7d823e8d8', 'thuoc_unit', 'Đơn vị liều', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "unit", "repeatGroup": "medications"}', 'Ghi đơn vị liều. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('aab5d116-e3b1-5ff9-b36f-6aecf259fdc6', 'thuoc_frequency', 'Tần suất', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "frequency", "repeatGroup": "medications"}', 'Ghi tần suất. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('24951833-d25c-555b-864a-1b95e5b82c72', 'thuoc_route', 'Đường dùng', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "route", "repeatGroup": "medications"}', 'Ghi đường dùng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('4cc6b8de-b63a-5abc-b3d4-25ca34a1ce57', 'thuoc_status', 'Trạng thái thuốc', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "status", "repeatGroup": "medications"}', 'Ghi trạng thái thuốc. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('d476a887-7674-5ba3-af79-71d516a3d692', 'thuoc_startedat', 'Ngày bắt đầu', 'thuoc_di_ung', 'text', NULL, 'mvp', 'medication', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "startedAt", "repeatGroup": "medications"}', 'Ghi ngày bắt đầu. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('1dd47b99-4b44-5c0f-8289-c78768182502', 'diung_kind', 'Loại phản ứng', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "kind", "repeatGroup": "allergies"}', 'Ghi loại phản ứng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('03db51f8-40e7-5fa0-9fd1-271700d80db9', 'diung_agentcategory', 'Nhóm tác nhân', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "agentCategory", "repeatGroup": "allergies"}', 'Ghi nhóm tác nhân. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('951fe500-880c-5586-bcb2-89560818a9f6', 'diung_allergen', 'Tác nhân', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "allergen", "repeatGroup": "allergies"}', 'Ghi tác nhân. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('2460d035-c660-52e8-ac54-30352526a50b', 'diung_reaction', 'Phản ứng', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "reaction", "repeatGroup": "allergies"}', 'Ghi phản ứng. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('24414ac3-faf0-55e6-9e8c-0dc784619fa4', 'diung_severity', 'Mức độ', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "severity", "repeatGroup": "allergies"}', 'Ghi mức độ. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('399cef54-81bd-5b1d-a337-756a7c54c7b3', 'diung_recordedat', 'Thời điểm ghi nhận', 'thuoc_di_ung', 'text', NULL, 'mvp', 'allergy', false, NULL, NULL, '{"locked": false, "system": false, "computed": false, "memberPath": "recordedAt", "repeatGroup": "allergies"}', 'Ghi thời điểm ghi nhận. Chọn Chưa rõ nếu chưa có thông tin xác minh.', 'Biểu mẫu suy tim 24/11/2026', '2026-12-01 00:27:22.481269+07', '2026-12-01 00:27:22.481269+07'),
	('256d3596-e2ef-5366-a68b-7a1c487e58d2', 'bn_ho_ten', 'Tên bệnh nhân', 'hanh_chinh', 'text', NULL, 'mvp', 'patient', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('b614d1b5-b66e-54e3-ba61-e3f586ef2d9d', 'ma_benh_nhan_his', 'Mã HIS (SoVaoVien)', 'hanh_chinh', 'text', NULL, 'mvp', 'patient', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('1bda2a27-9ed1-5694-badb-eba81563d3e5', 'ma_luot_kham_his', 'Số tiếp nhận', 'hanh_chinh', 'text', NULL, 'mvp', 'visit', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('9486c0fa-a312-5b1a-a50c-12849e47d9d9', 'ngay_kham', 'Ngày khám', 'hanh_chinh', 'date', NULL, 'mvp', 'visit', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('90101b8f-5aa3-5d40-b62c-8278c4ee77aa', 'phong_kham', 'Phòng khám', 'hanh_chinh', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('9b23a0e2-e0aa-5af7-aee0-c03e7097c81f', 'ha_tam_thu_dung', 'HA tâm thu đứng', 'sinh_ton', 'integer', 'mmHg', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.9; 4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('5d865ecf-cc93-5e87-9450-a7e090df4467', 'kho_tho_nang', 'Mức độ khó thở', 'trieu_chung_dien_bien', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": 1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2, 3]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('08af38c4-fd68-5b32-a98f-93c277563186', 'phu_chi_duoi_muc_do', 'Mức độ phù chi dưới', 'trieu_chung_dien_bien', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": 1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('20f1a824-3ae8-55bc-9015-078796548274', 'bien_thien_can_nang_7ngay', 'Biến thiên cân nặng 7 ngày', 'trieu_chung_dien_bien', 'number', 'kg', 'mvp', 'visit_value', false, -20, 20, '{"step": 0.1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "kg"}, "value": {"type": "number", "maximum": 20, "minimum": -20, "multipleOf": 0.1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "kg"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('ba173950-cf5e-5a57-8922-2d088668383e', 'trieu_chung_khong_dien_hinh', 'Triệu chứng không điển hình nổi bật', 'trieu_chung_dien_bien', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": 1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('caa6bb2e-4852-584d-86a6-9e958c601da9', 'danh_gia_suy_yeu_frailty', 'Điểm suy yếu CFS', 'lao_khoa', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": 1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "integer", "maximum": 9, "minimum": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('6ddb1171-f504-55af-9c94-5029e6d87f32', 'giam_ha_tu_the', 'Mức giảm HA tâm thu tư thế', 'sinh_ton', 'number', 'mmHg', 'mvp', 'computed', true, NULL, NULL, '{"rules": "1.1; 4.4", "entryRole": "auto", "unknownClearsValue": true}', 'Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1; 4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('fd80b4d6-bec2-5130-bbb9-97c89d9fe81d', 'trieu_chung_khang_tri_khi_nghi', 'Triệu chứng khi nghỉ kháng điều trị tối ưu', 'trieu_chung_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1–1.9', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('5449c18b-291d-5b40-b9b4-4582c03614b2', 'e_over_a_ratio', 'Tỉ lệ E/A Doppler', 'can_lam_sang', 'number', 'ratio', 'mvp', 'visit_value', false, 0.2, 5, '{"step": 0.01, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "ratio"}, "value": {"anyOf": [{"type": "number", "maximum": 5.0, "minimum": 0.2, "multipleOf": 0.01}, {"const": "not_measurable_af"}]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "ratio"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('9c631764-42d2-5647-8789-63568a12f73c', 'egfr_ckd_epi', 'eGFR kèm công thức', 'can_lam_sang', 'number', 'mL/min/1.73m2', 'mvp', 'visit_value', false, 1, 200, '{"step": 1, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "mL/min/1.73m2"}, "value": {"type": "number", "maximum": 200, "minimum": 1, "multipleOf": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "mL/min/1.73m2"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('6a166d96-1e33-51a6-825e-ccfdf8786750', 'egfr_formula', 'Công thức eGFR', 'can_lam_sang', 'single_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": null, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": ["CKD-EPI 2021", "MDRD", "Cockcroft-Gault", "Không rõ"]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('ad596e35-1ca0-56f9-8a14-c06e5eb7bee7', 'ecg_12_chuyen_dao', 'ECG có cấu trúc', 'can_lam_sang', 'object', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": null, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"$ref": "#/$defs/ecgValue"}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('35b02ec3-7f0c-56b1-9d2d-c380274193c6', 'xquang_nguc_thang', 'X-quang có cấu trúc', 'can_lam_sang', 'object', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": null, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"$ref": "#/$defs/xrayValue"}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('2ca11529-be49-5d2d-8738-8bd323322aab', 'bat_thuong_cau_truc_tim', 'Bất thường cấu trúc/chức năng tim đã được xác nhận', 'can_lam_sang', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"step": null, "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"type": ["string", "null"]}, "value": {}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"type": ["string", "null"]}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}', 'thang thử nghiệm, chờ bác sĩ duyệt', 'C1-contract.md §3; G1-review.md §6', '2026-12-01 00:27:22.86992+07', '2026-12-01 00:27:22.979886+07'),
	('50dd763d-be35-4a9d-89fe-e8864a1a5c09', 'diagnoses', 'Chẩn đoán có cấu trúc', 'benh_su_dong_mac', 'object', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ghi danh sách có cấu trúc; chọn Chưa rõ nếu chưa xác minh.', 'G2 D1/D2', '2026-12-01 00:27:22.979886+07', '2026-12-01 00:27:22.979886+07'),
	('796ddfe0-1d81-4ef1-8468-4d610cdc8f5d', 'medications', 'Thuốc đang dùng có cấu trúc', 'thuoc_di_ung', 'object', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ghi danh sách có cấu trúc; chọn Chưa rõ nếu chưa xác minh.', 'G2 D1/D2', '2026-12-01 00:27:22.979886+07', '2026-12-01 00:27:22.979886+07'),
	('7f0a2ec8-b844-4e15-a566-6d391b61e8a7', 'allergies', 'Dị ứng có cấu trúc', 'thuoc_di_ung', 'object', NULL, 'mvp', 'visit_value', false, NULL, NULL, NULL, 'Ghi danh sách có cấu trúc; chọn Chưa rõ nếu chưa xác minh.', 'G2 D1/D2', '2026-12-01 00:27:22.979886+07', '2026-12-01 00:27:22.979886+07'),
	('a06b3d08-f90b-5768-9d4b-22e8f9d40ab8', 'bn_ma', 'Mã bệnh nhân', 'hanh_chinh', 'text', NULL, 'mvp', 'patient', false, NULL, NULL, '{"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('f2ddff4c-2594-506d-bc4c-d44f3929e235', 'dien_bien_cap', 'Diễn biến cấp cần cấp cứu / nhập viện', 'trieu_chung_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1–1.9', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('994a3832-3790-5c94-a657-f4a30bac0d76', 'co_keo_co_ho_hap', 'Co kéo cơ hô hấp', 'trieu_chung_kham', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1–1.9', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('043afbfb-2f7c-5e88-a978-a34eb68bccbe', 'icd_chinh', 'ICD chính', 'chan_doan_nguy_co', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1; 2.3; HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('fe906839-52c1-5b2c-9542-20f2b598bd03', 'icd_phu', 'ICD phụ', 'chan_doan_nguy_co', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1; 2.3; HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('a43bbc6b-3a19-54e2-8c26-0062463e76d2', 'goi_y_nguy_co_icd', 'Yếu tố nguy cơ gợi ý từ ICD, chờ bác sĩ xác nhận', 'chan_doan_nguy_co', 'object', NULL, 'mvp', 'computed', true, NULL, NULL, '{"rules": "1.1; HIS", "entryRole": "auto", "unknownClearsValue": true}', 'Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1; HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('a05a1bd6-6880-5182-9bde-e10a3edb8320', 'goi_y_beo_phi', 'Gợi ý béo phì từ BMI ≥25, chờ bác sĩ xác nhận', 'chan_doan_nguy_co', 'boolean', NULL, 'mvp', 'computed', true, NULL, NULL, '{"rules": "1.1; HIS", "entryRole": "auto", "unknownClearsValue": true}', 'Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.1; HIS', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('a3e67a7b-dbdf-554d-b7e9-cbcdbab45c21', 'bat_thuong_cau_truc_chi_tiet', 'Dày thất trái / giãn buồng / bệnh van', 'can_lam_sang', 'multi_choice', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('d2e52348-6122-5db9-bafe-861a980831e3', 'roi_loan_tam_truong', 'Rối loạn tâm trương / tăng áp lực đổ đầy', 'can_lam_sang', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('d6ba091e-ffa5-50c2-9a5b-1ba5964a50ee', 'cls_hdl', 'HDL', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('d90c5d32-ef93-5719-bac8-3238b8ba26e3', 'cls_ldl', 'LDL', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('73e7fc83-8a19-5798-b3cb-e25c03d9d846', 'cls_cholesterol', 'Cholesterol', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07');
INSERT INTO public.field_definition (id, code, label_vi, section_code, data_type, canonical_unit, scope_status, storage_level, is_calculated, min_value, max_value, validation_rule, help_text, source_ref, created_at, updated_at) VALUES
	('a89989da-3972-5277-b374-a8cb9ecdbb65', 'cls_triglycerid', 'Triglycerid', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('d06d5419-702d-5e12-a8a1-d7767c77b500', 'cls_creatinin_nieu', 'Creatinin niệu', 'can_lam_sang', 'number', 'mmol/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('5fe38a20-419c-5842-857d-22e5ab133ac4', 'cls_albumin_nieu', 'Albumin niệu', 'can_lam_sang', 'number', 'mg/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('5cace276-1597-560b-956f-4a2facc4456a', 'natri_nieu_2gio', 'Natri niệu sau 2 giờ', 'can_lam_sang', 'number', 'mEq/L', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('0e31e1a5-f118-5827-a764-085907638359', 'nuoc_tieu_6gio', 'Nước tiểu tích lũy 6 giờ', 'can_lam_sang', 'number', 'mL', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 1.2–1.8; 2.1–2.4; 4.2', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('17b8c513-1cfe-5b64-886c-162fe7ad9c25', 'dang_dung_loi_tieu_quai_uong', 'Đang dùng lợi tiểu quai uống', 'thuoc', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 3.1–3.6; 4.1–4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('2cacdcb1-f92f-5cef-b180-44c5ce48a8d0', 'lieu_loi_tieu_quai_ngay', 'Liều lợi tiểu quai uống mỗi ngày', 'thuoc', 'number', 'mg/day', 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 3.1–3.6; 4.1–4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('bc73803b-de82-5741-9de4-19ebeb909603', 'nhom_thuoc_tu_dong', 'Nhóm thuốc từ bảng tra', 'thuoc', 'object', NULL, 'mvp', 'computed', true, NULL, NULL, '{"rules": "4.4", "entryRole": "auto", "unknownClearsValue": true}', 'Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('b802f169-43df-55c4-87d8-689dfbbbd9a1', 'suy_giam_nhan_thuc', 'Suy giảm nhận thức', 'lao_khoa', 'boolean', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "4.4", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: 4.4', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07'),
	('61b11449-e9e4-5a19-b888-de0d60203e4f', 'ghi_chu_lam_sang', 'Ghi chú lâm sàng', 'ghi_chu', 'text', NULL, 'mvp', 'visit_value', false, NULL, NULL, '{"rules": "Ghi chú", "entryRole": "doctor", "unknownClearsValue": true}', 'Chọn Chưa rõ khi chưa có thông tin xác minh.', 'docs/test-workflow/PLAN-v2.md; source/Rules-based_Suy_tim.md: Ghi chú', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07');


--
-- Data for Name: field_option; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.field_option (id, field_definition_id, option_code, label_vi, display_order, is_active) VALUES
	('3615b75f-05fe-5cb4-8ef0-e008f819c130', '39f17379-aabd-5e93-aafa-2646e07d867b', 'male', 'Nam', 1, true),
	('64188d30-0472-53db-b165-61ac80b1df72', '39f17379-aabd-5e93-aafa-2646e07d867b', 'female', 'Nữ', 2, true),
	('3f9a6e73-8cb7-52b8-bb2f-1f95639d4696', '39f17379-aabd-5e93-aafa-2646e07d867b', 'unknown', 'Chưa rõ', 3, true),
	('b0113e92-3f0c-525f-bc8d-3b811f9763bf', '66f54ba3-cb1c-510d-ba02-6c4b2f68c4e7', 'cai_thien', 'Cải thiện', 1, true),
	('b464eaf9-b200-55d0-8a5b-c8cefbe6c1d4', '66f54ba3-cb1c-510d-ba02-6c4b2f68c4e7', 'khong_doi', 'Không đổi', 2, true),
	('5b2782bf-e6ee-5a94-925e-fa521a039e02', '66f54ba3-cb1c-510d-ba02-6c4b2f68c4e7', 'nang_len', 'Nặng lên', 3, true),
	('307dd32c-5e04-5bf6-af55-485abb0528b6', '0ba20ca4-592a-5a46-9faf-7e66a2337912', 'nyha_i', 'Độ I', 1, true),
	('e16dac9a-297c-51db-9c4a-82093ec6ca2c', '0ba20ca4-592a-5a46-9faf-7e66a2337912', 'nyha_ii', 'Độ II', 2, true),
	('7d376e8e-b9d9-5e1b-bd61-c069e06f36f6', '0ba20ca4-592a-5a46-9faf-7e66a2337912', 'nyha_iii', 'Độ III', 3, true),
	('906cc37d-e6d7-54de-b8ec-0525e6a49f06', '0ba20ca4-592a-5a46-9faf-7e66a2337912', 'nyha_iv', 'Độ IV', 4, true),
	('a5eb6ee9-1dd1-54ab-9704-82dee4cae4e2', 'ff7258a6-6c28-5834-a841-228e81b5b89b', 'nyha_i', 'Độ I', 1, true),
	('45b21d11-d31a-5562-bfb6-1733b9c77d5a', 'ff7258a6-6c28-5834-a841-228e81b5b89b', 'nyha_ii', 'Độ II', 2, true),
	('06a678cd-3d36-5e1c-a2bf-0cce28f83df5', 'ff7258a6-6c28-5834-a841-228e81b5b89b', 'nyha_iii', 'Độ III', 3, true),
	('f5043dae-9ced-5c68-8524-476ef4cdea10', 'ff7258a6-6c28-5834-a841-228e81b5b89b', 'nyha_iv', 'Độ IV', 4, true),
	('867f4510-edca-5bf3-9e18-97910e4e6913', 'a64408d9-2bec-5e72-bd49-25709f60b54a', 'supine', 'Nằm', 1, true),
	('895b93a0-22d4-5fe9-9a11-7a1a9e0d7a06', 'a64408d9-2bec-5e72-bd49-25709f60b54a', 'sitting', 'Ngồi', 2, true),
	('3530e62a-7740-5d25-ac9e-e352f9a24e3a', 'a64408d9-2bec-5e72-bd49-25709f60b54a', 'standing', 'Đứng', 3, true),
	('786961c4-2396-5455-988e-32182eb769ba', '45837d96-35bc-5120-9d20-509511dc73d3', 'hs_troponin_t', 'hs-Troponin T', 1, true),
	('5637e03f-6553-5c65-b367-f3d291e695f2', '45837d96-35bc-5120-9d20-509511dc73d3', 'hs_troponin_i', 'hs-Troponin I', 2, true),
	('7bbae679-1ac1-5f93-a47e-27301ced5d81', '45837d96-35bc-5120-9d20-509511dc73d3', 'troponin_t', 'Troponin T', 3, true),
	('8377dd7a-1e31-5fe7-bd03-893880867e4a', '45837d96-35bc-5120-9d20-509511dc73d3', 'troponin_i', 'Troponin I', 4, true),
	('e69860a7-c6be-51c1-998d-9ec876c3c82a', '218c5eda-af09-59fc-bf95-8dedacf157b1', 'tu_su_dung_duoc', 'Tự sử dụng được', 1, true),
	('42841534-d750-5615-9e95-38c9f29f8934', '218c5eda-af09-59fc-bf95-8dedacf157b1', 'can_ho_tro', 'Cần hỗ trợ', 2, true),
	('6d2bc28a-97a1-5b95-9a26-ad86733a3217', '218c5eda-af09-59fc-bf95-8dedacf157b1', 'khong_tu_su_dung', 'Không tự sử dụng', 3, true),
	('f3464592-904f-5a21-8f8c-78d672c2321e', 'badab604-5d20-50b7-828d-9d350ff74005', 'du', 'Đủ', 1, true),
	('683fa420-6ce3-5cfd-bffa-73aaecbe567f', 'badab604-5d20-50b7-828d-9d350ff74005', 'han_che', 'Hạn chế', 2, true),
	('9c6824eb-9a7f-55b3-9bad-fdf3de4cc04d', 'badab604-5d20-50b7-828d-9d350ff74005', 'khong_du', 'Không đủ', 3, true),
	('b4e72e36-60a9-5766-bc6c-4e5123058315', '4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'co', 'Có', 1, true),
	('aabf4f9e-473f-526a-ac69-e2f2ae40d531', '4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'han_che', 'Hạn chế', 2, true),
	('11003d67-6611-52f2-8fbc-f10d5999ccce', '4ad469b5-7a9f-502e-88e4-bb6b249814a6', 'khong', 'Không', 3, true),
	('6cdc0cbd-1b85-55ef-8319-8d597c255d9f', '2c1d50ad-4da7-5c36-8b08-540e7256f6de', 'tot', 'Tốt', 1, true),
	('69f1ec54-ebb8-5494-8255-5b702ed18a80', '2c1d50ad-4da7-5c36-8b08-540e7256f6de', 'han_che', 'Hạn chế', 2, true),
	('aa407f53-670e-57f3-afa9-070dbff569e3', '2c1d50ad-4da7-5c36-8b08-540e7256f6de', 'khong', 'Không', 3, true),
	('f61c457b-784e-5f65-9c40-39fbbd4449de', '7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'tot', 'Tốt', 1, true),
	('6d5a9206-be65-5565-8bb3-1a5dbe8fe5d2', '7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'trung_binh', 'Trung bình', 2, true),
	('abcda6bf-b646-569b-93e2-09af9facf73d', '7b27bd34-c09b-57f4-b8d1-bd95856d67b1', 'it_khong', 'Ít/Không', 3, true),
	('f5b8f3d4-6c18-5fe8-a4d6-ce9c65a811ca', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'keo_dai_song', 'Kéo dài thời gian sống', 1, true),
	('7dc05146-59b4-5f65-ad8f-52e9c949b1cd', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'giam_nhap_vien', 'Giảm nhập viện', 2, true),
	('8ccd2bbd-b238-57f1-b460-01b8e31b6798', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'giam_trieu_chung', 'Giảm triệu chứng', 3, true),
	('e5a7087f-87fa-5564-a974-23e91f94b263', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'duy_tri_chuc_nang', 'Duy trì chức năng', 4, true),
	('f3a24ec2-87d7-5280-b81e-5cbb7b641ccb', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'nang_cao_chat_luong_song', 'Nâng cao chất lượng sống', 5, true),
	('704d344f-c03b-5c40-b6da-d739624f6bd4', '3c70cdb8-2b39-5691-a19c-4431fb27f840', 'cham_soc_giam_nhe', 'Chăm sóc giảm nhẹ', 6, true),
	('9a7b45a9-d19b-5b9d-a415-56763bdcd738', '34d18f70-403f-518d-923d-99ac3763fb69', 'stage_a', 'Stage A', 1, true),
	('d96b4e93-54d2-55b7-8215-b6543e866bb9', '34d18f70-403f-518d-923d-99ac3763fb69', 'stage_b', 'Stage B', 2, true),
	('e10e919b-d06d-53e0-9d8a-05afbe7dacf1', '34d18f70-403f-518d-923d-99ac3763fb69', 'stage_c', 'Stage C', 3, true),
	('75acc989-d624-58d1-88d5-234f9e14b9f9', '34d18f70-403f-518d-923d-99ac3763fb69', 'stage_d', 'Stage D', 4, true),
	('0843e10b-b319-55b6-a91c-c75f0f592835', 'e1682ea7-28dd-5846-93c0-8898d95229e5', 'hfref', 'EF giảm', 1, true),
	('c12c247e-83c3-5e53-9c63-014b5c7f2fc9', 'e1682ea7-28dd-5846-93c0-8898d95229e5', 'hfpef', 'EF bảo tồn', 2, true),
	('b05b7e08-1f37-5224-8e9c-3c6149cfea63', 'e1682ea7-28dd-5846-93c0-8898d95229e5', 'hfimef', 'EF cải thiện', 3, true),
	('c58a9b18-cc13-5213-bfb3-d66815fb44f2', 'e1682ea7-28dd-5846-93c0-8898d95229e5', 'unclassified', 'Chưa phân loại do thiếu EF', 4, true);
INSERT INTO public.field_option (id, field_definition_id, option_code, label_vi, display_order, is_active) VALUES
	('e661e6e4-057a-505c-a7a5-8c3032a9e6a1', 'e1682ea7-28dd-5846-93c0-8898d95229e5', 'hfmref', 'HFmrEF', 5, true),
	('ff257373-4e2a-53a9-81bb-df709b88852e', '5d865ecf-cc93-5e87-9450-a7e090df4467', '0', 'Không khó thở', 1, true),
	('b2694164-5957-552a-bdb7-3c648c6ed2dd', '5d865ecf-cc93-5e87-9450-a7e090df4467', '1', 'Khi gắng sức nặng (leo từ hai tầng)', 2, true),
	('219ef9e9-ccdc-5101-a32b-77c11f348599', '5d865ecf-cc93-5e87-9450-a7e090df4467', '2', 'Khi gắng sức nhẹ/sinh hoạt thường', 3, true),
	('3d15f509-7ccf-51bf-a850-f659373a73f4', '5d865ecf-cc93-5e87-9450-a7e090df4467', '3', 'Khi nghỉ hoặc phải ngồi dậy để thở', 4, true),
	('65dd058b-b929-522d-8f5c-4dd41e331249', '08af38c4-fd68-5b32-a98f-93c277563186', '0', 'Không phù', 1, true),
	('22aa9793-ec00-54c5-afb1-de9b780363f0', '08af38c4-fd68-5b32-a98f-93c277563186', '1', 'Phù mắt cá/1 phần 3 dưới cẳng chân, ấn lõm nông', 2, true),
	('01ed3f59-4e4e-5ec7-a195-6c5e7d90101f', '08af38c4-fd68-5b32-a98f-93c277563186', '2', 'Phù vượt 1 phần 3 cẳng chân, gồm quá gối/ấn lõm sâu/phù toàn thân', 3, true),
	('cb53764c-3fb6-5128-9e1d-a724ac9a904a', 'ba173950-cf5e-5a57-8922-2d088668383e', '0', 'Không', 1, true),
	('3cef4222-e1bb-5d70-8aa0-561d2d940b6b', 'ba173950-cf5e-5a57-8922-2d088668383e', '1', 'Lơ mơ/lú lẫn/sảng', 2, true),
	('48d5a2ad-9142-565a-ae79-609c9169d058', 'ba173950-cf5e-5a57-8922-2d088668383e', '2', 'Chán ăn/sụt ăn', 3, true),
	('0c473729-52c6-5a3a-b310-fcdd97ce2718', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '1', 'Rất khỏe, vận động tốt', 1, true),
	('ac2c3a70-062e-59b3-80a5-bc981a942172', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '2', 'Khỏe, chưa hoạt động đều như mức 1', 2, true),
	('2671f11a-d2e1-505f-9649-069bcc366feb', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '3', 'Quản lý bệnh tốt, sinh hoạt độc lập', 3, true),
	('771d2975-d2d0-5972-b016-6e7f801a27e2', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '4', 'Dễ tổn thương, triệu chứng hạn chế hoạt động', 4, true),
	('94fae77e-e9f9-5aa4-b9fa-5aaaf7914bc2', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '5', 'Suy yếu nhẹ, cần giúp việc phức tạp', 5, true),
	('a103212a-b756-547e-a5b8-d2a30e36d838', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '6', 'Suy yếu vừa, cần giúp hoạt động thường ngày', 6, true),
	('8d9df2e7-dff7-5b3b-87e5-844c0a87a857', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '7', 'Suy yếu nặng, phụ thuộc chăm sóc cá nhân', 7, true),
	('a6e48a47-05c9-5d6b-946e-af380c6ea380', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '8', 'Suy yếu rất nặng, phụ thuộc hoàn toàn', 8, true),
	('6976a0cc-aedd-5e70-8559-574da8563b99', 'caa6bb2e-4852-584d-86a6-9e958c601da9', '9', 'Bệnh giai đoạn cuối', 9, true),
	('536acb6f-f6a4-501e-8a19-8c8ccae82cd1', '6a166d96-1e33-51a6-825e-ccfdf8786750', 'ckd_epi_2021', 'CKD-EPI 2021', 1, true),
	('e9646ae9-e906-5a56-b746-163586138fed', '6a166d96-1e33-51a6-825e-ccfdf8786750', 'mdrd', 'MDRD', 2, true),
	('5ad2fb25-824d-561f-8c81-b4a8020192d4', '6a166d96-1e33-51a6-825e-ccfdf8786750', 'cockcroft_gault', 'Cockcroft-Gault', 3, true),
	('f9ad0110-8349-5c62-a303-f1e910de54e9', '6a166d96-1e33-51a6-825e-ccfdf8786750', 'unknown', 'Không rõ', 4, true),
	('ebefe9cf-f0e5-5a4e-8ac2-32725bdfacf1', 'a3e67a7b-dbdf-554d-b7e9-cbcdbab45c21', 'day_that_trai', 'Dày thất trái', 1, true),
	('781d1042-6433-53cc-98f8-7d95452be670', 'a3e67a7b-dbdf-554d-b7e9-cbcdbab45c21', 'gian_buong', 'Giãn buồng tim', 2, true),
	('09bb9051-288a-550d-8fe4-52b8dd1cab7c', 'a3e67a7b-dbdf-554d-b7e9-cbcdbab45c21', 'benh_van', 'Bệnh van tim', 3, true);


--
-- Data for Name: form_field; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.form_field (id, form_version_id, form_section_id, field_definition_id, display_order, required_for_confirm, is_visible, is_readonly, custom_label_vi, custom_help_text) VALUES
	('4db4511b-3db7-4264-9822-b53b82c68eb8', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', 'a06b3d08-f90b-5768-9d4b-22e8f9d40ab8', 1, false, true, false, NULL, NULL),
	('9c866d77-3b9d-4c05-b774-19be5bcd2e6b', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '256d3596-e2ef-5366-a68b-7a1c487e58d2', 2, false, true, false, NULL, NULL),
	('dbb885e4-9ea5-4fc3-8145-00727aaf201b', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '39f17379-aabd-5e93-aafa-2646e07d867b', 3, false, true, false, NULL, NULL),
	('f3cd326e-6bf3-4390-8615-e1352ce4924f', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', 'b614d1b5-b66e-54e3-ba61-e3f586ef2d9d', 4, false, true, false, NULL, NULL),
	('05ea30d6-0fe1-4bcc-b616-36fe9511cec6', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '1bda2a27-9ed1-5694-badb-eba81563d3e5', 5, false, true, false, NULL, NULL),
	('e466c790-ec43-449c-8b01-29e46b0961d1', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '9486c0fa-a312-5b1a-a50c-12849e47d9d9', 6, false, true, false, NULL, NULL),
	('de31bcc9-2d69-48f1-9de1-2ee005a9a52e', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '90101b8f-5aa3-5d40-b62c-8278c4ee77aa', 7, false, true, false, NULL, NULL),
	('2649213f-f9ef-4489-9d89-9750f6ef8cb4', '26900052-102b-4ea8-8390-88291d07bb20', 'd17a8df6-2df3-49d9-97c9-a152ca6e8285', '170072c5-c444-5903-a04d-f7ed0b0e54af', 8, false, true, true, NULL, NULL),
	('fa7064ff-d110-4b37-a836-b2e35d063ee8', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '87be28ab-1899-5738-94ba-79c0a26f7ec9', 1, false, true, false, NULL, NULL),
	('b28edc05-f4b8-4969-99a4-3be42e95aa0f', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '8e5d891f-c0db-528c-9875-568adaa2837c', 2, false, true, false, NULL, NULL),
	('1dfa6b6e-a296-43e2-860c-e7d87e8d33a8', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '76142158-0458-58ee-a5b7-41f6eb881c57', 3, false, true, false, NULL, NULL),
	('90576c2f-1cb3-43ef-8057-c9dea6c31608', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', 'c16244e4-463c-52ca-8f3a-fce1d6f9a8d4', 4, false, true, false, NULL, NULL),
	('b4163119-f9d5-4ee7-b667-1324e4b16b41', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '08e64d3e-62ec-5951-a020-98edbaa7756a', 5, false, true, false, NULL, NULL),
	('c677ca03-c91c-4651-98e6-939185b52eda', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '03e518a5-ce73-58fb-86e6-f28f2d1c30ab', 6, false, true, false, NULL, NULL),
	('cbaff9d6-c5e5-41c2-89e2-b8ec62f10b94', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '4b48b30f-15e3-5098-821e-5c4641938dd4', 7, false, true, false, NULL, NULL),
	('78b8de0e-ee66-4385-a19e-38230c29bce4', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '9b23a0e2-e0aa-5af7-aee0-c03e7097c81f', 8, false, true, false, NULL, NULL),
	('7b58a88d-dd79-4d8b-b822-c007c9de91c7', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '81d6bc40-74fd-5b35-a9d2-480d4a499937', 9, false, true, true, NULL, NULL),
	('6292b223-0bf4-4758-ae09-140103e31169', '26900052-102b-4ea8-8390-88291d07bb20', '9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '6ddb1171-f504-55af-9c94-5029e6d87f32', 10, false, true, true, NULL, NULL),
	('55eab36a-d6c6-4171-a15d-69a803011bbb', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'a499185d-1672-5aca-b817-91623acbc877', 1, false, true, false, NULL, NULL),
	('c0f7aa96-5692-4e0f-a443-7e370add54d6', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'f6858393-ef73-5968-b109-60f469f2a936', 2, false, true, false, NULL, NULL),
	('94cf1298-79ae-4204-9d15-3a3056783717', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'dbb35cfc-0cf8-5fc0-ace7-b4b9132495e2', 3, false, true, false, NULL, NULL),
	('83bf3eb8-b986-4abb-b528-52c1b9a3d1c5', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '35f96590-807f-5448-af94-5b0584b67bc3', 4, false, true, false, NULL, NULL),
	('3cf1d104-e4c3-4c2a-8853-77a79d65f676', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '3dc51dcb-e37d-5056-b340-45cbc638ddac', 5, false, true, false, NULL, NULL),
	('4cae8f51-57a7-429a-a87f-15bbfa25838d', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'a0f49c79-5167-5f5b-a164-6159e26392b9', 6, false, true, false, NULL, NULL),
	('dac5e079-e475-4b2c-a8d7-651b13841e9d', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '3d7d2ef8-ec36-5bcc-943a-c7f61aa6d142', 7, false, true, false, NULL, NULL),
	('58ac7d15-58c4-4d44-acb3-f6cb275b4e32', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '2cd0ff9d-2835-54ac-aced-302304306ad5', 8, false, true, false, NULL, NULL),
	('c7096c6c-b8ab-4eb6-8bc5-df8b049c506c', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '0ba20ca4-592a-5a46-9faf-7e66a2337912', 9, false, true, false, NULL, NULL),
	('04bf6dd8-80db-42ee-920d-da97295f94f5', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'fd80b4d6-bec2-5130-bbb9-97c89d9fe81d', 10, false, true, false, NULL, NULL),
	('37080b8c-f200-4cc7-9c67-fc2193cfc356', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'f2ddff4c-2594-506d-bc4c-d44f3929e235', 11, false, true, false, NULL, NULL),
	('6f883394-dae9-43b5-9d8c-7e38bb6549c8', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '994a3832-3790-5c94-a657-f4a30bac0d76', 12, false, true, false, NULL, NULL),
	('4fa2127e-0f9b-4754-9b58-326ccddf714b', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '5d865ecf-cc93-5e87-9450-a7e090df4467', 13, false, true, false, NULL, NULL),
	('561ff6f0-6d45-410f-a5ef-4d26344f17c3', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '08af38c4-fd68-5b32-a98f-93c277563186', 14, false, true, false, NULL, NULL),
	('323fa244-cfcc-4ccc-9bc5-81801c202fb8', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', '20f1a824-3ae8-55bc-9015-078796548274', 15, false, true, false, NULL, NULL),
	('decb2873-8124-413e-83a3-c11daa24a429', '26900052-102b-4ea8-8390-88291d07bb20', 'eebe1050-a935-4301-a938-38a02ca21d77', 'ba173950-cf5e-5a57-8922-2d088668383e', 16, false, true, false, NULL, NULL),
	('d59bd370-50ab-4a14-a3d6-ad84d8dcc22a', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '043afbfb-2f7c-5e88-a978-a34eb68bccbe', 1, false, true, false, NULL, NULL),
	('869d6104-efc5-413f-b306-53e2c83b5972', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'fe906839-52c1-5b2c-9542-20f2b598bd03', 2, false, true, false, NULL, NULL),
	('50b59e19-47f4-4b60-bb52-e1b557580e54', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '50dd763d-be35-4a9d-89fe-e8864a1a5c09', 3, false, true, false, NULL, NULL),
	('a743bdc6-57ab-4b28-8a20-19b432d6f6b6', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '2b3ef450-40bb-583d-ac9d-3d84b1af60bd', 4, false, true, false, NULL, NULL),
	('be692648-ef53-486f-a24e-343fa64fba69', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '8ad8e55d-93ec-5eb8-9f5c-f93abcd8ecc7', 5, false, true, false, NULL, NULL),
	('eee17fd1-b64a-4d24-ab07-38cc92dd1d53', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '532b16a9-13a5-5be2-8bcf-d49956053e43', 6, false, true, false, NULL, NULL),
	('b5fe09cf-315a-4dba-a540-4c9b8388d9e0', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'b50ba240-e677-5fe9-bd04-76efd9cfedc1', 7, false, true, false, NULL, NULL),
	('e5ee95ab-3f8e-47af-b1cb-6d1203b32c06', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', '49687dc7-7181-5353-82fd-74959503587f', 8, false, true, false, NULL, NULL),
	('a074c378-b6fc-4c85-b458-762b10f80383', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'd8992296-2a89-5bf5-bae7-636ead74f2ca', 9, false, true, false, NULL, NULL),
	('f1bb4b99-9b57-4bf9-b740-84bb6e8ef620', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'b9d7409d-eb01-552d-b929-46f1d42601d9', 10, false, true, false, NULL, NULL),
	('eaffd163-951d-4d56-bba5-064f39d36fbb', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'a43bbc6b-3a19-54e2-8c26-0062463e76d2', 11, false, true, true, NULL, NULL),
	('6837bd6f-a5dc-4fee-a475-51bce38a0fa2', '26900052-102b-4ea8-8390-88291d07bb20', '694a2faf-2d82-4665-83d1-db66e5938dc7', 'a05a1bd6-6880-5182-9bde-e10a3edb8320', 12, false, true, true, NULL, NULL),
	('d1e37ce8-f985-4ced-8ab4-769145ca7369', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '28ffd661-6e7b-5883-98b6-4da9d90d043d', 1, false, true, false, NULL, NULL),
	('90ccef40-dadf-4bf3-ba12-8a117a6a6201', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '2ca11529-be49-5d2d-8738-8bd323322aab', 2, false, true, false, NULL, NULL),
	('a725e429-9781-4059-a2c8-e0c22fb94e6a', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'a3e67a7b-dbdf-554d-b7e9-cbcdbab45c21', 3, false, true, false, NULL, NULL),
	('61483764-8505-457c-9128-0c1193eadad7', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'd2e52348-6122-5db9-bafe-861a980831e3', 4, false, true, false, NULL, NULL);
INSERT INTO public.form_field (id, form_version_id, form_section_id, field_definition_id, display_order, required_for_confirm, is_visible, is_readonly, custom_label_vi, custom_help_text) VALUES
	('287e5e7a-9985-4eb4-b185-941d3cbe8b42', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '5449c18b-291d-5b40-b9b4-4582c03614b2', 5, false, true, false, NULL, NULL),
	('9a3e8799-3af5-49e0-a1db-9a658f960d55', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'ad596e35-1ca0-56f9-8a14-c06e5eb7bee7', 6, false, true, false, NULL, NULL),
	('603b8306-2398-4041-acba-e2b3d6763844', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '35b02ec3-7f0c-56b1-9d2d-c380274193c6', 7, false, true, false, NULL, NULL),
	('a0d77f14-d487-4176-b0b8-01fc6ede0c80', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'c632fdaf-9a99-5d20-8988-262a7edb16bc', 8, false, true, false, NULL, NULL),
	('26d8b5c7-2b1d-4bce-81fa-e4e8a1e01b83', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '13298908-40d3-5891-8a9a-2f70a9ef0ad0', 9, false, true, false, NULL, NULL),
	('6747d80d-c8ca-46a1-9b67-9ac397d8693d', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'e4845f99-e3c8-5263-87e6-cd7f23d2496d', 10, false, true, false, NULL, NULL),
	('b913b442-2699-4b8b-ae6c-88ba949aaec3', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '37cb154e-7413-5e1b-b640-269fedaf41e3', 11, false, true, false, NULL, NULL),
	('b7697aec-f7a1-4fa2-9e65-3778f4d72113', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '96d1b6b1-8474-5f12-a2e9-70c099b81d42', 12, false, true, false, NULL, NULL),
	('3527ed98-58d1-4e15-9dd4-e3b111138032', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'e17fa29e-7803-56c5-89a1-018c9222a39c', 13, false, true, false, NULL, NULL),
	('8319e2a8-b399-4475-a1c2-9e73cfa0d8c1', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'ba736530-2608-574d-ac4a-55aa6c24a51b', 14, false, true, false, NULL, NULL),
	('2f7b750e-c834-47d1-b5bb-39801ec1d0f5', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'd6ba091e-ffa5-50c2-9a5b-1ba5964a50ee', 15, false, true, false, NULL, NULL),
	('300f2ac3-8e42-46bb-ad45-28a80c929427', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'd90c5d32-ef93-5719-bac8-3238b8ba26e3', 16, false, true, false, NULL, NULL),
	('14540db7-4616-424c-8bbd-1d5d6b31334e', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '73e7fc83-8a19-5798-b3cb-e25c03d9d846', 17, false, true, false, NULL, NULL),
	('92f37e3a-323d-403d-b279-832d74db3aad', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'a89989da-3972-5277-b374-a8cb9ecdbb65', 18, false, true, false, NULL, NULL),
	('13d25fb9-4f02-4e9a-94a2-f2eee9764903', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', 'd06d5419-702d-5e12-a8a1-d7767c77b500', 19, false, true, false, NULL, NULL),
	('1fe9a470-4a05-4904-9fac-32f173ba69da', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '5fe38a20-419c-5842-857d-22e5ab133ac4', 20, false, true, false, NULL, NULL),
	('a37ab12b-56e0-47b8-a08c-db736c9ea08d', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '5cace276-1597-560b-956f-4a2facc4456a', 21, false, true, false, NULL, NULL),
	('80466d7d-e1c0-4c4d-b2c9-e24900e38e67', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '0e31e1a5-f118-5827-a764-085907638359', 22, false, true, false, NULL, NULL),
	('5262f517-4847-4558-bfa7-fd6d8605ef0c', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '9c631764-42d2-5647-8789-63568a12f73c', 23, false, true, true, NULL, NULL),
	('c831051b-810c-47da-9260-ccea42aa819a', '26900052-102b-4ea8-8390-88291d07bb20', 'dde023d8-a341-4181-afd1-03257d670e08', '6a166d96-1e33-51a6-825e-ccfdf8786750', 24, false, true, true, NULL, NULL),
	('494c55cf-9aea-41ec-a667-4023851d27db', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '796ddfe0-1d81-4ef1-8468-4d610cdc8f5d', 1, false, true, false, NULL, NULL),
	('ea456410-f887-4ced-b821-6b9cd00dae26', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '7f0a2ec8-b844-4e15-a566-6d391b61e8a7', 2, false, true, false, NULL, NULL),
	('5fe4be73-9bf6-4a47-b9eb-f6f206e0ee5d', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '17b8c513-1cfe-5b64-886c-162fe7ad9c25', 3, false, true, false, NULL, NULL),
	('d11bc7a8-813c-40fb-8b61-28e3f0bd1cfa', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '2cacdcb1-f92f-5cef-b180-44c5ce48a8d0', 4, false, true, false, NULL, NULL),
	('667cafe7-2158-4bf5-beb0-6e5b89912124', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '60838194-7c49-5468-954d-8583525ca985', 5, false, true, true, NULL, NULL),
	('0550a341-ceb9-4424-841d-56fbad7feb42', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', '53a014c1-65ff-5099-90f9-699c3d59e037', 6, false, true, true, NULL, NULL),
	('6bb99d79-e596-4891-af79-caa7cd4bc3a5', '26900052-102b-4ea8-8390-88291d07bb20', '1c906220-1597-4c90-936a-065acf5d9650', 'bc73803b-de82-5741-9de4-19ebeb909603', 7, false, true, true, NULL, NULL),
	('8064adb0-f622-447c-b917-74d9037aeaf3', '26900052-102b-4ea8-8390-88291d07bb20', '5f604d23-546f-4734-b861-652a085aaa47', 'caa6bb2e-4852-584d-86a6-9e958c601da9', 1, false, true, false, NULL, NULL),
	('be0d9f52-818f-47a9-8bf6-b003904956eb', '26900052-102b-4ea8-8390-88291d07bb20', '5f604d23-546f-4734-b861-652a085aaa47', 'b802f169-43df-55c4-87d8-689dfbbbd9a1', 2, false, true, false, NULL, NULL),
	('6a400af1-da38-4eda-a627-86dc5991b7d3', '26900052-102b-4ea8-8390-88291d07bb20', 'd580544d-b33e-41fc-8184-56ed55b513a7', '61b11449-e9e4-5a19-b888-de0d60203e4f', 1, false, true, false, NULL, NULL);


--
-- Data for Name: form_section; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.form_section (id, form_version_id, section_code, title_vi, description, display_order) VALUES
	('d17a8df6-2df3-49d9-97c9-a152ca6e8285', '26900052-102b-4ea8-8390-88291d07bb20', 'hanh_chinh', 'Hành chính', NULL, 1),
	('9ca46b4f-74ac-4cfb-9d92-e2fa1e0996f8', '26900052-102b-4ea8-8390-88291d07bb20', 'sinh_ton', 'Sinh hiệu', NULL, 2),
	('eebe1050-a935-4301-a938-38a02ca21d77', '26900052-102b-4ea8-8390-88291d07bb20', 'trieu_chung_kham', 'Triệu chứng & khám', NULL, 3),
	('694a2faf-2d82-4665-83d1-db66e5938dc7', '26900052-102b-4ea8-8390-88291d07bb20', 'chan_doan_nguy_co', 'Chẩn đoán & yếu tố nguy cơ', NULL, 4),
	('dde023d8-a341-4181-afd1-03257d670e08', '26900052-102b-4ea8-8390-88291d07bb20', 'can_lam_sang', 'Cận lâm sàng', NULL, 5),
	('1c906220-1597-4c90-936a-065acf5d9650', '26900052-102b-4ea8-8390-88291d07bb20', 'thuoc', 'Thuốc', NULL, 6),
	('5f604d23-546f-4734-b861-652a085aaa47', '26900052-102b-4ea8-8390-88291d07bb20', 'lao_khoa', 'Lão khoa', NULL, 7),
	('d580544d-b33e-41fc-8184-56ed55b513a7', '26900052-102b-4ea8-8390-88291d07bb20', 'ghi_chu', 'Ghi chú', NULL, 8);


--
-- Data for Name: form_template; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.form_template (id, code, name, description, is_active, created_at) VALUES
	('fba1cd0d-dfb0-5dd3-91bb-8e9fa87bf381', 'heart_failure_intake', 'Biểu mẫu thu thập dữ liệu lâm sàng suy tim', 'Biểu mẫu nhập tay chuẩn hóa dữ liệu bệnh nhân suy tim trước AI (MVP Nhóm 1, 2, 6).', true, '2026-12-01 00:27:22.481269+07');


--
-- Data for Name: form_version; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.form_version (id, form_template_id, version_no, version_label, status, based_on_version_id, change_note, definition_overrides, created_by, created_at, published_at, published_by, row_version) VALUES
	('26900052-102b-4ea8-8390-88291d07bb20', 'fba1cd0d-dfb0-5dd3-91bb-8e9fa87bf381', 1, 'v2.1', 'published', NULL, 'Biểu mẫu HFCARE v2.1 cho bản nộp', '{"bmi": {"labelVi": "BMI", "dataType": "number", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": "kg/m2", "validationRule": {"rules": "1.1; 4.4", "entryRole": "auto", "unknownClearsValue": true}}, "mach": {"labelVi": "Mạch / tần số tim", "dataType": "integer", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "/min", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "spo2": {"labelVi": "SpO₂", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "%", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "bn_ma": {"labelVi": "Mã bệnh nhân", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "patient", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "cls_bnp": {"labelVi": "BNP", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "pg/mL", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_clo": {"labelVi": "Cl", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_hdl": {"labelVi": "HDL", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_ldl": {"labelVi": "LDL", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "icd_phu": {"labelVi": "ICD phụ", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "met_moi": {"labelVi": "Mệt mỏi", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "cls_kali": {"labelVi": "K", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_lvef": {"labelVi": "LVEF", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "%", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "dau_nguc": {"labelVi": "Đau ngực kiểu mạch vành", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "nhip_tho": {"labelVi": "Nhịp thở", "dataType": "integer", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "/min", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "_workflow": {"inputContract": "hf-ai-input/2.0", "mappingVersion": "hf-map/2.0", "contractVersion": "hf-workflow/1.0"}, "allergies": {"labelVi": "Dị ứng / ADR", "dataType": "object", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}}, "bn_ho_ten": {"labelVi": "Tên bệnh nhân", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "patient", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "cls_hba1c": {"labelVi": "HbA1c", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "%", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_natri": {"labelVi": "Na", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "diagnoses": {"labelVi": "Mã bệnh kèm theo", "dataType": "object", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "icd_chinh": {"labelVi": "ICD chính", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "luot_tuoi": {"labelVi": "Tuổi tại ngày khám", "dataType": "integer", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": "years", "validationRule": {"rules": "HIS; 4.4", "entryRole": "auto", "unknownClearsValue": true}}, "ngay_kham": {"labelVi": "Ngày khám", "dataType": "date", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "visit", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "phong_kham": {"labelVi": "Phòng khám", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "ts_beo_phi": {"labelVi": "Béo phì (bác sĩ xác nhận)", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "can_nang_kg": {"labelVi": "Cân nặng", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "kg", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "co_da_thuoc": {"labelVi": "Đa thuốc (≥5)", "dataType": "boolean", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"rules": "4.4", "entryRole": "auto", "unknownClearsValue": true}}, "medications": {"labelVi": "Thuốc đang dùng (tên, liều, lịch S/T/C/Tr)", "dataType": "object", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}}, "ran_am_phoi": {"labelVi": "Ran ẩm phổi", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "bn_gioi_tinh": {"labelVi": "Giới tính", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "patient", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "chieu_cao_cm": {"labelVi": "Chiều cao", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "cm", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "egfr_ckd_epi": {"labelVi": "eGFR CKD-EPI 2021", "dataType": "number", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": "mL/min/1.73m2", "validationRule": {"step": 1, "rules": "4.2; CKD-EPI 2021", "entryRole": "auto", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "mL/min/1.73m2"}, "value": {"type": "number", "maximum": 200, "minimum": 1, "multipleOf": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "mL/min/1.73m2"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "egfr_formula": {"labelVi": "Công thức eGFR", "dataType": "single_choice", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"step": null, "rules": "4.2; CKD-EPI 2021", "entryRole": "auto", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": ["CKD-EPI 2021", "MDRD", "Cockcroft-Gault", "Không rõ"]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "kho_tho_nang": {"labelVi": "Mức độ khó thở", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": 1, "rules": "1.1–1.9", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2, 3]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "_formContract": "v2", "cls_creatinin": {"labelVi": "Creatinin máu", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "umol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_nt_probnp": {"labelVi": "NT-proBNP", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "pg/mL", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "dien_bien_cap": {"labelVi": "Diễn biến cấp cần cấp cứu / nhập viện", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "goi_y_beo_phi": {"labelVi": "Gợi ý béo phì từ BMI ≥25, chờ bác sĩ xác nhận", "dataType": "boolean", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"rules": "1.1; HIS", "entryRole": "auto", "unknownClearsValue": true}}, "nyha_hien_tai": {"labelVi": "NYHA", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "e_over_a_ratio": {"labelVi": "Tỉ lệ E/A Doppler", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "ratio", "validationRule": {"step": 0.01, "rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "ratio"}, "value": {"anyOf": [{"type": "number", "maximum": 5.0, "minimum": 0.2, "multipleOf": 0.01}, {"const": "not_measurable_af"}]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "ratio"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "giam_ha_tu_the": {"labelVi": "Mức giảm HA tâm thu tư thế", "dataType": "number", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": "mmHg", "validationRule": {"rules": "1.1; 4.4", "entryRole": "auto", "unknownClearsValue": true}}, "nuoc_tieu_6gio": {"labelVi": "Nước tiểu tích lũy 6 giờ", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mL", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_cholesterol": {"labelVi": "Cholesterol", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_triglycerid": {"labelVi": "Triglycerid", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "ha_tam_thu_dung": {"labelVi": "HA tâm thu đứng", "dataType": "integer", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmHg", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "kho_tho_khi_nam": {"labelVi": "Khó thở khi nằm", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "natri_nieu_2gio": {"labelVi": "Natri niệu sau 2 giờ", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mEq/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "cls_albumin_nieu": {"labelVi": "Albumin niệu", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mg/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "co_keo_co_ho_hap": {"labelVi": "Co kéo cơ hô hấp", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "ghi_chu_lam_sang": {"labelVi": "Ghi chú lâm sàng", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "ghi_chu", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "Ghi chú", "entryRole": "doctor", "unknownClearsValue": true}}, "huyet_ap_tam_thu": {"labelVi": "HA tâm thu", "dataType": "integer", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "memberPath": null, "repeatGroup": null, "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmHg", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "ma_benh_nhan_his": {"labelVi": "Mã HIS (SoVaoVien)", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "patient", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "ma_luot_kham_his": {"labelVi": "Số tiếp nhận", "dataType": "text", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "scopeStatus": "mvp", "sectionCode": "hanh_chinh", "isCalculated": false, "storageLevel": "visit", "canonicalUnit": null, "validationRule": {"rules": "HIS", "entryRole": "nurse", "unknownClearsValue": true}}, "phu_hai_chi_duoi": {"labelVi": "Phù hai chi dưới", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "tinh_mach_co_noi": {"labelVi": "Tĩnh mạch cổ nổi", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "ts_benh_than_man": {"labelVi": "Bệnh thận mạn", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "ts_tang_huyet_ap": {"labelVi": "Tăng huyết áp (bác sĩ xác nhận)", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "ecg_12_chuyen_dao": {"labelVi": "ECG (có sóng Q bệnh lý)", "dataType": "object", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": null, "rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"$ref": "#/$defs/ecgValue"}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "goi_y_nguy_co_icd": {"labelVi": "Yếu tố nguy cơ gợi ý từ ICD, chờ bác sĩ xác nhận", "dataType": "object", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"rules": "1.1; HIS", "entryRole": "auto", "unknownClearsValue": true}}, "ts_dai_thao_duong": {"labelVi": "Đái tháo đường (bác sĩ xác nhận)", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "xquang_nguc_thang": {"labelVi": "X-quang ngực thẳng", "dataType": "object", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": null, "rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"$ref": "#/$defs/xrayValue"}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "cls_creatinin_nieu": {"labelVi": "Creatinin niệu", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmol/L", "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "requiresMeasuredAt": true, "unknownClearsValue": true}}, "nhom_thuoc_tu_dong": {"labelVi": "Nhóm thuốc từ bảng tra", "dataType": "object", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"rules": "4.4", "entryRole": "auto", "unknownClearsValue": true}}, "suy_giam_nhan_thuc": {"labelVi": "Suy giảm nhận thức", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "lao_khoa", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "4.4", "entryRole": "doctor", "unknownClearsValue": true}}, "huyet_ap_tam_truong": {"labelVi": "HA tâm trương", "dataType": "integer", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "nurse", "memberPath": null, "repeatGroup": null, "scopeStatus": "mvp", "sectionCode": "sinh_ton", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mmHg", "validationRule": {"rules": "1.9; 4.4", "entryRole": "nurse", "unknownClearsValue": true}}, "phu_chi_duoi_muc_do": {"labelVi": "Mức độ phù chi dưới", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": 1, "rules": "1.1–1.9", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "roi_loan_tam_truong": {"labelVi": "Rối loạn tâm trương / tăng áp lực đổ đầy", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "unknownClearsValue": true}}, "kho_tho_khi_gang_suc": {"labelVi": "Khó thở khi gắng sức", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "ts_benh_mach_vanh_nmct": {"labelVi": "Bệnh mạch vành / NMCT", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "bat_thuong_cau_truc_tim": {"labelVi": "Bất thường cấu trúc / chức năng tim", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": null, "rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"type": ["string", "null"]}, "value": {}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"type": ["string", "null"]}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "lieu_loi_tieu_quai_ngay": {"labelVi": "Liều lợi tiểu quai uống mỗi ngày", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "mg/day", "validationRule": {"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}}, "danh_gia_suy_yeu_frailty": {"labelVi": "Điểm suy yếu CFS", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "lao_khoa", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": 1, "rules": "4.4", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "integer", "maximum": 9, "minimum": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "kho_tho_kich_phat_ve_dem": {"labelVi": "Khó thở kịch phát về đêm", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}, "so_luong_thuoc_dong_thoi": {"labelVi": "Số thuốc đồng thời", "dataType": "integer", "helpText": "Hệ thống tính khi đủ đầu vào; thiếu dữ liệu thì Chưa rõ.", "entryRole": "auto", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": true, "storageLevel": "computed", "canonicalUnit": null, "validationRule": {"rules": "4.4", "entryRole": "auto", "unknownClearsValue": true}}, "ts_hoa_tri_thuoc_doc_tim": {"labelVi": "Hóa trị / thuốc độc tim", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "bien_thien_can_nang_7ngay": {"labelVi": "Biến thiên cân nặng 7 ngày", "dataType": "number", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": "kg", "validationRule": {"step": 0.1, "rules": "1.1–1.9", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "kg"}, "value": {"type": "number", "maximum": 20, "minimum": -20, "multipleOf": 0.1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": "kg"}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "ts_rung_nhi_roi_loan_nhip": {"labelVi": "Rung nhĩ", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "chan_doan_nguy_co", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1; 2.3; HIS", "entryRole": "doctor", "unknownClearsValue": true}}, "trieu_chung_khong_dien_hinh": {"labelVi": "Triệu chứng không điển hình", "dataType": "single_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"step": 1, "rules": "1.1–1.9", "entryRole": "doctor", "workflowSchema": {"oneOf": [{"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"enum": [0, 1, 2]}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "answered"}}, "additionalProperties": false}, {"type": "object", "required": ["value_state", "value"], "properties": {"unit": {"const": null}, "value": {"type": "null"}, "reason": {"type": "string", "minLength": 1}, "measuredAt": {"anyOf": [{"type": "string", "format": "date-time"}, {"type": "null"}]}, "value_state": {"const": "unknown"}}, "additionalProperties": false}]}, "workflowContract": "hf-workflow/1.0", "unknownClearsValue": true}}, "bat_thuong_cau_truc_chi_tiet": {"labelVi": "Dày thất trái / giãn buồng / bệnh van", "dataType": "multi_choice", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "can_lam_sang", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.2–1.8; 2.1–2.4; 4.2", "entryRole": "doctor", "unknownClearsValue": true}}, "dang_dung_loi_tieu_quai_uong": {"labelVi": "Đang dùng lợi tiểu quai uống", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "thuoc", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "3.1–3.6; 4.1–4.4", "entryRole": "doctor", "unknownClearsValue": true}}, "trieu_chung_khang_tri_khi_nghi": {"labelVi": "Triệu chứng khi nghỉ kháng điều trị tối ưu", "dataType": "boolean", "helpText": "Chọn Chưa rõ khi chưa có thông tin xác minh.", "entryRole": "doctor", "scopeStatus": "mvp", "sectionCode": "trieu_chung_kham", "isCalculated": false, "storageLevel": "visit_value", "canonicalUnit": null, "validationRule": {"rules": "1.1–1.9", "entryRole": "doctor", "unknownClearsValue": true}}}', 'fb65ae24-3f49-5dc1-8b5a-b08957ac449e', '2026-12-01 00:27:23.124507+07', '2026-12-01 00:27:23.124507+07', 'fb65ae24-3f49-5dc1-8b5a-b08957ac449e', 1);


--
-- Data for Name: password_reset_request; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: patient; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: patient_care_assignment; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: patient_record_request; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: role_permission; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.role_permission (role, permission_code, granted) VALUES
	('admin', 'accounts.manage', true),
	('doctor', 'accounts.manage', false),
	('nurse', 'accounts.manage', false),
	('admin', 'permissions.manage', true),
	('doctor', 'permissions.manage', false),
	('nurse', 'permissions.manage', false),
	('admin', 'credentials.reveal', true),
	('doctor', 'credentials.reveal', false),
	('nurse', 'credentials.reveal', false),
	('admin', 'forms.manage', true),
	('doctor', 'forms.manage', false),
	('nurse', 'forms.manage', false),
	('admin', 'audit.read', true),
	('doctor', 'audit.read', false),
	('nurse', 'audit.read', false),
	('admin', 'records.manage', true),
	('doctor', 'records.manage', false),
	('nurse', 'records.manage', false),
	('admin', 'care.manage', true),
	('doctor', 'care.manage', false),
	('nurse', 'care.manage', false),
	('admin', 'patients.read', false),
	('doctor', 'patients.read', true),
	('nurse', 'patients.read', true),
	('admin', 'patients.create', false),
	('doctor', 'patients.create', true),
	('nurse', 'patients.create', true),
	('admin', 'patients.update', false),
	('doctor', 'patients.update', true),
	('nurse', 'patients.update', true),
	('admin', 'records.requests.read', false),
	('doctor', 'records.requests.read', true),
	('nurse', 'records.requests.read', true),
	('admin', 'records.requests.write', false),
	('doctor', 'records.requests.write', false),
	('nurse', 'records.requests.write', true),
	('admin', 'visits.create', false),
	('doctor', 'visits.create', false),
	('nurse', 'visits.create', true),
	('admin', 'visits.mine', false),
	('doctor', 'visits.mine', true),
	('nurse', 'visits.mine', false),
	('admin', 'visits.intake_list', false),
	('doctor', 'visits.intake_list', false),
	('nurse', 'visits.intake_list', true),
	('admin', 'visits.read', false),
	('doctor', 'visits.read', true),
	('nurse', 'visits.read', true),
	('admin', 'visits.intake', false),
	('doctor', 'visits.intake', false);
INSERT INTO public.role_permission (role, permission_code, granted) VALUES
	('nurse', 'visits.intake', true),
	('admin', 'visits.clinical', false),
	('doctor', 'visits.clinical', true),
	('nurse', 'visits.clinical', false),
	('admin', 'visits.submit', false),
	('doctor', 'visits.submit', false),
	('nurse', 'visits.submit', true),
	('admin', 'queue.read', false),
	('doctor', 'queue.read', true),
	('nurse', 'queue.read', false),
	('admin', 'visits.claim', false),
	('doctor', 'visits.claim', true),
	('nurse', 'visits.claim', false),
	('admin', 'visits.review', false),
	('doctor', 'visits.review', true),
	('nurse', 'visits.review', false),
	('admin', 'visits.confirm', false),
	('doctor', 'visits.confirm', true),
	('nurse', 'visits.confirm', false),
	('admin', 'visits.revise', false),
	('doctor', 'visits.revise', true),
	('nurse', 'visits.revise', false),
	('admin', 'visits.ai_export', false),
	('doctor', 'visits.ai_export', true),
	('nurse', 'visits.ai_export', false),
	('admin', 'workflow.read', false),
	('doctor', 'workflow.read', true),
	('nurse', 'workflow.read', false),
	('admin', 'workflow.edit', false),
	('doctor', 'workflow.edit', true),
	('nurse', 'workflow.edit', false),
	('admin', 'workflow.run', false),
	('doctor', 'workflow.run', true),
	('nurse', 'workflow.run', false),
	('admin', 'workflow.decide', false),
	('doctor', 'workflow.decide', true),
	('nurse', 'workflow.decide', false);


--
-- Data for Name: temporary_credential; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: user_session; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_allergy; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_diagnosis; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_lab_result; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_medication; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_orthostatic_bp; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_revision; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_value; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: visit_value_option; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: workflow_pharmacist_assignment; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Name: ai_module_confirmation ai_module_confirmation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_confirmation
    ADD CONSTRAINT ai_module_confirmation_pkey PRIMARY KEY (id);


--
-- Name: ai_module_decision ai_module_decision_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_decision
    ADD CONSTRAINT ai_module_decision_pkey PRIMARY KEY (id);


--
-- Name: ai_module_run ai_module_run_id_visit_id_module_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_id_visit_id_module_key UNIQUE (id, visit_id, module);


--
-- Name: ai_module_run ai_module_run_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_pkey PRIMARY KEY (id);


--
-- Name: ai_module_run ai_module_run_visit_id_module_attempt_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_visit_id_module_attempt_key UNIQUE (visit_id, module, attempt);


--
-- Name: ai_workflow ai_workflow_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_workflow
    ADD CONSTRAINT ai_workflow_pkey PRIMARY KEY (visit_id);


--
-- Name: ai_workflow_request ai_workflow_request_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_workflow_request
    ADD CONSTRAINT ai_workflow_request_pkey PRIMARY KEY (actor, endpoint, idempotency_key);


--
-- Name: app_user pk_app_user; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_user
    ADD CONSTRAINT pk_app_user PRIMARY KEY (id);


--
-- Name: audit_log pk_audit_log; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT pk_audit_log PRIMARY KEY (id);


--
-- Name: field_ai_module pk_field_ai_module; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_ai_module
    ADD CONSTRAINT pk_field_ai_module PRIMARY KEY (field_definition_id, ai_module_code);


--
-- Name: field_definition pk_field_definition; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_definition
    ADD CONSTRAINT pk_field_definition PRIMARY KEY (id);


--
-- Name: field_option pk_field_option; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_option
    ADD CONSTRAINT pk_field_option PRIMARY KEY (id);


--
-- Name: form_field pk_form_field; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_field
    ADD CONSTRAINT pk_form_field PRIMARY KEY (id);


--
-- Name: form_section pk_form_section; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_section
    ADD CONSTRAINT pk_form_section PRIMARY KEY (id);


--
-- Name: form_template pk_form_template; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_template
    ADD CONSTRAINT pk_form_template PRIMARY KEY (id);


--
-- Name: form_version pk_form_version; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT pk_form_version PRIMARY KEY (id);


--
-- Name: password_reset_request pk_password_reset_request; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_request
    ADD CONSTRAINT pk_password_reset_request PRIMARY KEY (id);


--
-- Name: patient pk_patient; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT pk_patient PRIMARY KEY (id);


--
-- Name: patient_care_assignment pk_patient_care_assignment; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_care_assignment
    ADD CONSTRAINT pk_patient_care_assignment PRIMARY KEY (id);


--
-- Name: patient_record_request pk_patient_record_request; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_record_request
    ADD CONSTRAINT pk_patient_record_request PRIMARY KEY (id);


--
-- Name: user_session pk_user_session; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT pk_user_session PRIMARY KEY (id);


--
-- Name: visit pk_visit; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT pk_visit PRIMARY KEY (id);


--
-- Name: visit_allergy pk_visit_allergy; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_allergy
    ADD CONSTRAINT pk_visit_allergy PRIMARY KEY (id);


--
-- Name: visit_diagnosis pk_visit_diagnosis; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_diagnosis
    ADD CONSTRAINT pk_visit_diagnosis PRIMARY KEY (id);


--
-- Name: visit_lab_result pk_visit_lab_result; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_lab_result
    ADD CONSTRAINT pk_visit_lab_result PRIMARY KEY (id);


--
-- Name: visit_medication pk_visit_medication; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_medication
    ADD CONSTRAINT pk_visit_medication PRIMARY KEY (id);


--
-- Name: visit_orthostatic_bp pk_visit_orthostatic_bp; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_orthostatic_bp
    ADD CONSTRAINT pk_visit_orthostatic_bp PRIMARY KEY (id);


--
-- Name: visit_revision pk_visit_revision; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_revision
    ADD CONSTRAINT pk_visit_revision PRIMARY KEY (id);


--
-- Name: visit_value pk_visit_value; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value
    ADD CONSTRAINT pk_visit_value PRIMARY KEY (visit_id, field_definition_id);


--
-- Name: visit_value_option pk_visit_value_option; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value_option
    ADD CONSTRAINT pk_visit_value_option PRIMARY KEY (visit_id, field_definition_id, field_option_id);


--
-- Name: role_permission role_permission_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_pkey PRIMARY KEY (role, permission_code);


--
-- Name: temporary_credential temporary_credential_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.temporary_credential
    ADD CONSTRAINT temporary_credential_pkey PRIMARY KEY (user_id);


--
-- Name: app_user uq_app_user_username; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.app_user
    ADD CONSTRAINT uq_app_user_username UNIQUE (username);


--
-- Name: field_definition uq_field_definition_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_definition
    ADD CONSTRAINT uq_field_definition_code UNIQUE (code);


--
-- Name: field_option uq_field_option_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_option
    ADD CONSTRAINT uq_field_option_code UNIQUE (field_definition_id, option_code);


--
-- Name: field_option uq_field_option_id_field; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_option
    ADD CONSTRAINT uq_field_option_id_field UNIQUE (id, field_definition_id);


--
-- Name: field_option uq_field_option_order; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_option
    ADD CONSTRAINT uq_field_option_order UNIQUE (field_definition_id, display_order);


--
-- Name: form_field uq_form_field_section_order; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_field
    ADD CONSTRAINT uq_form_field_section_order UNIQUE (form_section_id, display_order);


--
-- Name: form_field uq_form_field_version_def; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_field
    ADD CONSTRAINT uq_form_field_version_def UNIQUE (form_version_id, field_definition_id);


--
-- Name: form_section uq_form_section_id_version; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_section
    ADD CONSTRAINT uq_form_section_id_version UNIQUE (id, form_version_id);


--
-- Name: form_section uq_form_section_version_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_section
    ADD CONSTRAINT uq_form_section_version_code UNIQUE (form_version_id, section_code);


--
-- Name: form_section uq_form_section_version_order; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_section
    ADD CONSTRAINT uq_form_section_version_order UNIQUE (form_version_id, display_order);


--
-- Name: form_template uq_form_template_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_template
    ADD CONSTRAINT uq_form_template_code UNIQUE (code);


--
-- Name: form_version uq_form_version_template_no; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT uq_form_version_template_no UNIQUE (form_template_id, version_no);


--
-- Name: patient uq_patient_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT uq_patient_code UNIQUE (patient_code);


--
-- Name: user_session uq_user_session_token_hash; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT uq_user_session_token_hash UNIQUE (refresh_token_hash);


--
-- Name: visit uq_visit_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT uq_visit_code UNIQUE (visit_code);


--
-- Name: visit_diagnosis uq_visit_diagnosis_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_diagnosis
    ADD CONSTRAINT uq_visit_diagnosis_code UNIQUE (visit_id, code);


--
-- Name: visit_revision uq_visit_revision_visit_no; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_revision
    ADD CONSTRAINT uq_visit_revision_visit_no UNIQUE (visit_id, revision_no);


--
-- Name: workflow_pharmacist_assignment workflow_pharmacist_assignment_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_pharmacist_assignment
    ADD CONSTRAINT workflow_pharmacist_assignment_pkey PRIMARY KEY (patient_id, pharmacist_user_id);


--
-- Name: ix_ai_confirmation_current; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_ai_confirmation_current ON public.ai_module_confirmation USING btree (output_ref, alert_id) WHERE (superseded_at IS NULL);


--
-- Name: ix_ai_confirmation_visit; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_ai_confirmation_visit ON public.ai_module_confirmation USING btree (visit_id, created_at);


--
-- Name: ix_ai_decision_current; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_ai_decision_current ON public.ai_module_decision USING btree (visit_id, module) WHERE (superseded_at IS NULL);


--
-- Name: ix_ai_decision_visit_module; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_ai_decision_visit_module ON public.ai_module_decision USING btree (visit_id, module, decided_at DESC);


--
-- Name: ix_ai_run_inflight; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_ai_run_inflight ON public.ai_module_run USING btree (visit_id, module) WHERE (status = 'running'::text);


--
-- Name: ix_ai_run_visit_module; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_ai_run_visit_module ON public.ai_module_run USING btree (visit_id, module, attempt DESC);


--
-- Name: ix_app_user_role_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_app_user_role_active ON public.app_user USING btree (role, is_active);


--
-- Name: ix_audit_actor_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_audit_actor_time ON public.audit_log USING btree (actor_user_id, occurred_at DESC);


--
-- Name: ix_audit_entity_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_audit_entity_time ON public.audit_log USING btree (entity_type, entity_id, occurred_at DESC);


--
-- Name: ix_audit_occurred_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_audit_occurred_at ON public.audit_log USING btree (occurred_at DESC);


--
-- Name: ix_care_active_pair; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_care_active_pair ON public.patient_care_assignment USING btree (patient_id, doctor_user_id) WHERE (revoked_at IS NULL);


--
-- Name: ix_care_doctor_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_care_doctor_patient ON public.patient_care_assignment USING btree (doctor_user_id, patient_id) WHERE (revoked_at IS NULL);


--
-- Name: ix_care_patient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_care_patient ON public.patient_care_assignment USING btree (patient_id, assigned_at DESC);


--
-- Name: ix_field_ai_module_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_field_ai_module_code ON public.field_ai_module USING btree (ai_module_code);


--
-- Name: ix_field_def_scope_section; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_field_def_scope_section ON public.field_definition USING btree (scope_status, section_code);


--
-- Name: ix_form_field_def; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_form_field_def ON public.form_field USING btree (field_definition_id);


--
-- Name: ix_password_reset_request_ip_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_password_reset_request_ip_time ON public.password_reset_request USING btree (client_ip_hash, last_requested_at DESC) WHERE (client_ip_hash IS NOT NULL);


--
-- Name: ix_password_reset_request_status_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_password_reset_request_status_time ON public.password_reset_request USING btree (status, last_requested_at DESC);


--
-- Name: ix_password_reset_request_user_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_password_reset_request_user_time ON public.password_reset_request USING btree (username_normalized, last_requested_at DESC);


--
-- Name: ix_patient_external_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patient_external_code ON public.patient USING btree (external_patient_code) WHERE (external_patient_code IS NOT NULL);


--
-- Name: ix_patient_full_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patient_full_name ON public.patient USING btree (full_name);


--
-- Name: ix_patient_record_request_patient_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patient_record_request_patient_time ON public.patient_record_request USING btree (patient_id, requested_at DESC);


--
-- Name: ix_patient_record_request_status_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patient_record_request_status_time ON public.patient_record_request USING btree (status, requested_at DESC);


--
-- Name: ix_patient_record_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_patient_record_status ON public.patient USING btree (record_status, updated_at DESC);


--
-- Name: ix_temporary_credential_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_temporary_credential_expiry ON public.temporary_credential USING btree (expires_at);


--
-- Name: ix_user_session_user_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_user_session_user_active ON public.user_session USING btree (user_id, expires_at) WHERE (revoked_at IS NULL);


--
-- Name: ix_visit_allergy_visit_kind; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_allergy_visit_kind ON public.visit_allergy USING btree (visit_id, kind);


--
-- Name: ix_visit_assigned_doctor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_assigned_doctor ON public.visit USING btree (assigned_doctor_id, patient_id, visit_date DESC) WHERE (assigned_doctor_id IS NOT NULL);


--
-- Name: ix_visit_bp_visit_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_bp_visit_time ON public.visit_orthostatic_bp USING btree (visit_id, measured_at);


--
-- Name: ix_visit_diagnosis_primary; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ix_visit_diagnosis_primary ON public.visit_diagnosis USING btree (visit_id) WHERE (role = 'primary'::text);


--
-- Name: ix_visit_form_version; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_form_version ON public.visit USING btree (form_version_id);


--
-- Name: ix_visit_lab_visit_code_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_lab_visit_code_time ON public.visit_lab_result USING btree (visit_id, lab_code, measured_at DESC);


--
-- Name: ix_visit_med_visit_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_med_visit_status ON public.visit_medication USING btree (visit_id, status);


--
-- Name: ix_visit_patient_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_patient_date ON public.visit USING btree (patient_id, visit_date DESC);


--
-- Name: ix_visit_revision_visit_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_revision_visit_time ON public.visit_revision USING btree (visit_id, created_at DESC);


--
-- Name: ix_visit_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_status ON public.visit USING btree (status);


--
-- Name: ix_visit_value_field; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_value_field ON public.visit_value USING btree (field_definition_id);


--
-- Name: ix_visit_value_option_opt; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_value_option_opt ON public.visit_value_option USING btree (field_option_id);


--
-- Name: ix_visit_waiting_submitted; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX ix_visit_waiting_submitted ON public.visit USING btree (submitted_at, id) WHERE (status = 'waiting'::public.visit_status);


--
-- Name: uq_password_reset_request_pending_user; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_password_reset_request_pending_user ON public.password_reset_request USING btree (username_normalized) WHERE ((status)::text = 'pending'::text);


--
-- Name: uq_patient_cccd; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_patient_cccd ON public.patient USING btree (cccd) WHERE (cccd IS NOT NULL);


--
-- Name: uq_patient_record_request_pending_type; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_patient_record_request_pending_type ON public.patient_record_request USING btree (patient_id, request_type) WHERE ((status)::text = 'pending'::text);


--
-- Name: ux_form_version_one_published; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX ux_form_version_one_published ON public.form_version USING btree (form_template_id) WHERE (status = 'published'::public.form_version_status);


--
-- Name: ai_module_confirmation trg_ai_module_confirmation_history; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_ai_module_confirmation_history BEFORE DELETE OR UPDATE ON public.ai_module_confirmation FOR EACH ROW EXECUTE FUNCTION public.fn_workflow_history_guard();


--
-- Name: ai_module_decision trg_ai_module_decision_history; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_ai_module_decision_history BEFORE DELETE OR UPDATE ON public.ai_module_decision FOR EACH ROW EXECUTE FUNCTION public.fn_workflow_history_guard();


--
-- Name: ai_module_run trg_ai_module_run_history; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_ai_module_run_history BEFORE DELETE OR UPDATE ON public.ai_module_run FOR EACH ROW EXECUTE FUNCTION public.fn_workflow_history_guard();


--
-- Name: app_user trg_app_user_row_version; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_app_user_row_version BEFORE UPDATE ON public.app_user FOR EACH ROW EXECUTE FUNCTION public.fn_bump_row_version();


--
-- Name: app_user trg_app_user_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_app_user_updated_at BEFORE UPDATE ON public.app_user FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();


--
-- Name: audit_log trg_audit_log_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_log_append_only BEFORE DELETE OR UPDATE ON public.audit_log FOR EACH ROW EXECUTE FUNCTION public.fn_append_only_immutable();


--
-- Name: audit_log trg_audit_log_no_clinical_data; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_audit_log_no_clinical_data BEFORE INSERT ON public.audit_log FOR EACH ROW EXECUTE FUNCTION public.fn_audit_log_no_clinical_data();


--
-- Name: field_definition trg_field_definition_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_field_definition_updated_at BEFORE UPDATE ON public.field_definition FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();


--
-- Name: form_field trg_form_field_immutable; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_form_field_immutable BEFORE INSERT OR DELETE OR UPDATE ON public.form_field FOR EACH ROW EXECUTE FUNCTION public.fn_form_structure_immutable();


--
-- Name: form_section trg_form_section_immutable; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_form_section_immutable BEFORE INSERT OR DELETE OR UPDATE ON public.form_section FOR EACH ROW EXECUTE FUNCTION public.fn_form_structure_immutable();


--
-- Name: form_version trg_form_version_immutable; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_form_version_immutable BEFORE DELETE OR UPDATE ON public.form_version FOR EACH ROW EXECUTE FUNCTION public.fn_form_version_immutable();


--
-- Name: patient trg_patient_immutable_code; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_patient_immutable_code BEFORE UPDATE ON public.patient FOR EACH ROW EXECUTE FUNCTION public.fn_patient_immutable_code();


--
-- Name: visit_allergy trg_visit_allergy_confirmed_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_allergy_confirmed_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_allergy FOR EACH ROW EXECUTE FUNCTION public.fn_visit_child_confirmed_guard();


--
-- Name: visit_orthostatic_bp trg_visit_bp_confirmed_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_bp_confirmed_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_orthostatic_bp FOR EACH ROW EXECUTE FUNCTION public.fn_visit_child_confirmed_guard();


--
-- Name: visit_diagnosis trg_visit_diagnosis_confirmed_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_diagnosis_confirmed_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_diagnosis FOR EACH ROW EXECUTE FUNCTION public.fn_visit_child_confirmed_guard();


--
-- Name: visit_lab_result trg_visit_lab_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_lab_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_lab_result FOR EACH ROW EXECUTE FUNCTION public.fn_visit_lab_guard();


--
-- Name: visit trg_visit_lifecycle_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_lifecycle_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit FOR EACH ROW EXECUTE FUNCTION public.fn_visit_lifecycle_guard();


--
-- Name: visit_medication trg_visit_med_confirmed_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_med_confirmed_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_medication FOR EACH ROW EXECUTE FUNCTION public.fn_visit_child_confirmed_guard();


--
-- Name: visit_revision trg_visit_revision_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_revision_append_only BEFORE DELETE OR UPDATE ON public.visit_revision FOR EACH ROW EXECUTE FUNCTION public.fn_append_only_immutable();


--
-- Name: visit_value trg_visit_value_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_value_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_value FOR EACH ROW EXECUTE FUNCTION public.fn_visit_value_guard();


--
-- Name: visit_value trg_visit_value_multichoice_deferred; Type: TRIGGER; Schema: public; Owner: -
--

CREATE CONSTRAINT TRIGGER trg_visit_value_multichoice_deferred AFTER INSERT OR UPDATE ON public.visit_value DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION public.fn_visit_value_multichoice_deferred();


--
-- Name: visit_value_option trg_visit_value_option_guard; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_value_option_guard BEFORE INSERT OR DELETE OR UPDATE ON public.visit_value_option FOR EACH ROW EXECUTE FUNCTION public.fn_visit_value_option_guard();


--
-- Name: visit_value trg_visit_value_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_visit_value_updated_at BEFORE UPDATE ON public.visit_value FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();


--
-- Name: ai_module_confirmation ai_module_confirmation_actor_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_confirmation
    ADD CONSTRAINT ai_module_confirmation_actor_fkey FOREIGN KEY (actor) REFERENCES public.app_user(id);


--
-- Name: ai_module_confirmation ai_module_confirmation_output_ref_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_confirmation
    ADD CONSTRAINT ai_module_confirmation_output_ref_fkey FOREIGN KEY (output_ref) REFERENCES public.ai_module_run(id) ON DELETE RESTRICT;


--
-- Name: ai_module_confirmation ai_module_confirmation_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_confirmation
    ADD CONSTRAINT ai_module_confirmation_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE RESTRICT;


--
-- Name: ai_module_decision ai_module_decision_decided_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_decision
    ADD CONSTRAINT ai_module_decision_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES public.app_user(id);


--
-- Name: ai_module_decision ai_module_decision_run_id_visit_id_module_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_decision
    ADD CONSTRAINT ai_module_decision_run_id_visit_id_module_fkey FOREIGN KEY (run_id, visit_id, module) REFERENCES public.ai_module_run(id, visit_id, module);


--
-- Name: ai_module_decision ai_module_decision_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_decision
    ADD CONSTRAINT ai_module_decision_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE RESTRICT;


--
-- Name: ai_module_run ai_module_run_form_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_form_version_id_fkey FOREIGN KEY (form_version_id) REFERENCES public.form_version(id);


--
-- Name: ai_module_run ai_module_run_run_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_run_by_fkey FOREIGN KEY (run_by) REFERENCES public.app_user(id);


--
-- Name: ai_module_run ai_module_run_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_module_run
    ADD CONSTRAINT ai_module_run_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE RESTRICT;


--
-- Name: ai_workflow_request ai_workflow_request_actor_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_workflow_request
    ADD CONSTRAINT ai_workflow_request_actor_fkey FOREIGN KEY (actor) REFERENCES public.app_user(id);


--
-- Name: ai_workflow ai_workflow_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ai_workflow
    ADD CONSTRAINT ai_workflow_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE RESTRICT;


--
-- Name: audit_log audit_log_actor_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_log
    ADD CONSTRAINT audit_log_actor_user_id_fkey FOREIGN KEY (actor_user_id) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: field_ai_module field_ai_module_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_ai_module
    ADD CONSTRAINT field_ai_module_field_definition_id_fkey FOREIGN KEY (field_definition_id) REFERENCES public.field_definition(id) ON DELETE CASCADE;


--
-- Name: field_option field_option_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.field_option
    ADD CONSTRAINT field_option_field_definition_id_fkey FOREIGN KEY (field_definition_id) REFERENCES public.field_definition(id) ON DELETE CASCADE;


--
-- Name: form_field form_field_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_field
    ADD CONSTRAINT form_field_field_definition_id_fkey FOREIGN KEY (field_definition_id) REFERENCES public.field_definition(id) ON DELETE RESTRICT;


--
-- Name: form_field form_field_form_section_id_form_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_field
    ADD CONSTRAINT form_field_form_section_id_form_version_id_fkey FOREIGN KEY (form_section_id, form_version_id) REFERENCES public.form_section(id, form_version_id) ON DELETE CASCADE;


--
-- Name: form_section form_section_form_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_section
    ADD CONSTRAINT form_section_form_version_id_fkey FOREIGN KEY (form_version_id) REFERENCES public.form_version(id) ON DELETE CASCADE;


--
-- Name: form_version form_version_based_on_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT form_version_based_on_version_id_fkey FOREIGN KEY (based_on_version_id) REFERENCES public.form_version(id) ON DELETE RESTRICT;


--
-- Name: form_version form_version_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT form_version_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: form_version form_version_form_template_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT form_version_form_template_id_fkey FOREIGN KEY (form_template_id) REFERENCES public.form_template(id) ON DELETE RESTRICT;


--
-- Name: form_version form_version_published_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.form_version
    ADD CONSTRAINT form_version_published_by_fkey FOREIGN KEY (published_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: password_reset_request password_reset_request_handled_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_request
    ADD CONSTRAINT password_reset_request_handled_by_fkey FOREIGN KEY (handled_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: password_reset_request password_reset_request_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_request
    ADD CONSTRAINT password_reset_request_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.app_user(id) ON DELETE SET NULL;


--
-- Name: patient_care_assignment patient_care_assignment_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_care_assignment
    ADD CONSTRAINT patient_care_assignment_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.app_user(id);


--
-- Name: patient_care_assignment patient_care_assignment_doctor_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_care_assignment
    ADD CONSTRAINT patient_care_assignment_doctor_user_id_fkey FOREIGN KEY (doctor_user_id) REFERENCES public.app_user(id);


--
-- Name: patient_care_assignment patient_care_assignment_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_care_assignment
    ADD CONSTRAINT patient_care_assignment_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(id);


--
-- Name: patient_care_assignment patient_care_assignment_revoked_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_care_assignment
    ADD CONSTRAINT patient_care_assignment_revoked_by_fkey FOREIGN KEY (revoked_by) REFERENCES public.app_user(id);


--
-- Name: patient patient_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: patient_record_request patient_record_request_handled_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_record_request
    ADD CONSTRAINT patient_record_request_handled_by_fkey FOREIGN KEY (handled_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: patient_record_request patient_record_request_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_record_request
    ADD CONSTRAINT patient_record_request_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(id) ON DELETE RESTRICT;


--
-- Name: patient_record_request patient_record_request_requested_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient_record_request
    ADD CONSTRAINT patient_record_request_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: patient patient_record_status_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_record_status_updated_by_fkey FOREIGN KEY (record_status_updated_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: patient patient_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.app_user(id);


--
-- Name: temporary_credential temporary_credential_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.temporary_credential
    ADD CONSTRAINT temporary_credential_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.app_user(id) ON DELETE CASCADE;


--
-- Name: user_session user_session_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_session
    ADD CONSTRAINT user_session_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.app_user(id) ON DELETE CASCADE;


--
-- Name: visit_allergy visit_allergy_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_allergy
    ADD CONSTRAINT visit_allergy_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE CASCADE;


--
-- Name: visit visit_assigned_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_assigned_doctor_id_fkey FOREIGN KEY (assigned_doctor_id) REFERENCES public.app_user(id);


--
-- Name: visit visit_confirmed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_confirmed_by_fkey FOREIGN KEY (confirmed_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: visit visit_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: visit_diagnosis visit_diagnosis_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_diagnosis
    ADD CONSTRAINT visit_diagnosis_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id);


--
-- Name: visit visit_form_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_form_version_id_fkey FOREIGN KEY (form_version_id) REFERENCES public.form_version(id) ON DELETE RESTRICT;


--
-- Name: visit_lab_result visit_lab_result_lab_code_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_lab_result
    ADD CONSTRAINT visit_lab_result_lab_code_fkey FOREIGN KEY (lab_code) REFERENCES public.field_definition(code) ON DELETE RESTRICT;


--
-- Name: visit_lab_result visit_lab_result_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_lab_result
    ADD CONSTRAINT visit_lab_result_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE CASCADE;


--
-- Name: visit_medication visit_medication_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_medication
    ADD CONSTRAINT visit_medication_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE CASCADE;


--
-- Name: visit_orthostatic_bp visit_orthostatic_bp_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_orthostatic_bp
    ADD CONSTRAINT visit_orthostatic_bp_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE CASCADE;


--
-- Name: visit visit_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(id) ON DELETE RESTRICT;


--
-- Name: visit_revision visit_revision_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_revision
    ADD CONSTRAINT visit_revision_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.app_user(id) ON DELETE RESTRICT;


--
-- Name: visit_revision visit_revision_form_version_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_revision
    ADD CONSTRAINT visit_revision_form_version_id_fkey FOREIGN KEY (form_version_id) REFERENCES public.form_version(id) ON DELETE RESTRICT;


--
-- Name: visit_revision visit_revision_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_revision
    ADD CONSTRAINT visit_revision_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE RESTRICT;


--
-- Name: visit visit_submitted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_submitted_by_fkey FOREIGN KEY (submitted_by) REFERENCES public.app_user(id);


--
-- Name: visit visit_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit
    ADD CONSTRAINT visit_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.app_user(id);


--
-- Name: visit_value visit_value_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value
    ADD CONSTRAINT visit_value_field_definition_id_fkey FOREIGN KEY (field_definition_id) REFERENCES public.field_definition(id) ON DELETE RESTRICT;


--
-- Name: visit_value visit_value_field_option_id_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value
    ADD CONSTRAINT visit_value_field_option_id_field_definition_id_fkey FOREIGN KEY (field_option_id, field_definition_id) REFERENCES public.field_option(id, field_definition_id) ON DELETE RESTRICT;


--
-- Name: visit_value_option visit_value_option_field_option_id_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value_option
    ADD CONSTRAINT visit_value_option_field_option_id_field_definition_id_fkey FOREIGN KEY (field_option_id, field_definition_id) REFERENCES public.field_option(id, field_definition_id) ON DELETE RESTRICT;


--
-- Name: visit_value_option visit_value_option_visit_id_field_definition_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value_option
    ADD CONSTRAINT visit_value_option_visit_id_field_definition_id_fkey FOREIGN KEY (visit_id, field_definition_id) REFERENCES public.visit_value(visit_id, field_definition_id) ON DELETE CASCADE;


--
-- Name: visit_value visit_value_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.visit_value
    ADD CONSTRAINT visit_value_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visit(id) ON DELETE CASCADE;


--
-- Name: workflow_pharmacist_assignment workflow_pharmacist_assignment_assigned_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_pharmacist_assignment
    ADD CONSTRAINT workflow_pharmacist_assignment_assigned_by_fkey FOREIGN KEY (assigned_by) REFERENCES public.app_user(id);


--
-- Name: workflow_pharmacist_assignment workflow_pharmacist_assignment_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_pharmacist_assignment
    ADD CONSTRAINT workflow_pharmacist_assignment_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(id) ON DELETE RESTRICT;


--
-- Name: workflow_pharmacist_assignment workflow_pharmacist_assignment_pharmacist_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_pharmacist_assignment
    ADD CONSTRAINT workflow_pharmacist_assignment_pharmacist_user_id_fkey FOREIGN KEY (pharmacist_user_id) REFERENCES public.app_user(id);


--
-- PostgreSQL database dump complete
--

COMMIT;
